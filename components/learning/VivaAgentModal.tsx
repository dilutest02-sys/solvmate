// File: components/learning/VivaAgentModal.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import {
  CallStatus,
  ExamAmbition,
  VivaConceptAnchor,
  VivaEvaluationResult,
  VivaPlanTier,
  VivaTranscriptMessage,
} from '@/types/viva';
import {
  SolvmateVivaController,
  startNativeMicSpeechRecognition,
} from '@/lib/voice/vapi-client';
import { buildDeterministicVivaFeedback } from '@/lib/mastery/viva-mastery-bridge';

export interface VivaAgentModalProps {
  visible: boolean;
  studentId: string;
  studentName: string;
  grade: 8 | 9 | 10 | 11 | 12;
  examAmbition: ExamAmbition;
  hobbies: readonly string[];
  planTier: VivaPlanTier;
  vivaSessionId: string;
  concepts: readonly VivaConceptAnchor[];
  vapiPublicKey?: string;
  onCompleteViva: (
    evaluation: VivaEvaluationResult,
    transcript: readonly VivaTranscriptMessage[]
  ) => void;
  onClose: () => void;
}

export const VivaAgentModal: React.FC<VivaAgentModalProps> = ({
  visible,
  studentId,
  studentName,
  grade,
  examAmbition,
  hobbies,
  planTier,
  vivaSessionId,
  concepts,
  vapiPublicKey,
  onCompleteViva,
  onClose,
}) => {
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [messages, setMessages] = useState<VivaTranscriptMessage[]>([]);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListeningMic, setIsListeningMic] = useState<boolean>(false);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);
  const [verifiedIds, setVerifiedIds] = useState<string[]>([]);
  const [reinforceIds, setReinforceIds] = useState<string[]>([]);
  const [draftResponse, setDraftResponse] = useState<string>('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const micPulseAnim = useRef(new Animated.Value(1)).current;
  const controllerRef = useRef<SolvmateVivaController | null>(null);
  const micSessionRef = useRef<{ stop: () => void } | null>(null);

  // Pulse animation for AI teacher avatar when speaking
  useEffect(() => {
    if (isSpeaking) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.16,
            duration: 450,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 450,
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
      return () => loop.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isSpeaking, pulseAnim]);

  // Pulse animation for live mic dictation button when actively recording
  useEffect(() => {
    if (isListeningMic) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(micPulseAnim, {
            toValue: 1.22,
            duration: 380,
            useNativeDriver: true,
          }),
          Animated.timing(micPulseAnim, {
            toValue: 1,
            duration: 380,
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
      return () => loop.stop();
    } else {
      micPulseAnim.setValue(1);
    }
  }, [isListeningMic, micPulseAnim]);

  const handleFinalizeEvaluation = useCallback(
    (
      finalTranscript: readonly VivaTranscriptMessage[],
      finalVerifiedIds: readonly string[]
    ) => {
      const evaluation = buildDeterministicVivaFeedback({
        vivaSessionId,
        studentId,
        studentName,
        grade,
        examAmbition,
        transcript: finalTranscript,
        concepts,
        verifiedConceptIds: finalVerifiedIds,
      });
      onCompleteViva(evaluation, finalTranscript);
    },
    [
      concepts,
      examAmbition,
      grade,
      onCompleteViva,
      studentId,
      studentName,
      vivaSessionId,
    ]
  );

  useEffect(() => {
    if (!visible) return;

    const controller = new SolvmateVivaController({
      onStatusChange: (nextStatus) => {
        setCallStatus(nextStatus);
      },
      onMessage: (msg) => {
        setMessages((prev) => [...prev, msg]);
      },
      onSpeechStart: () => setIsSpeaking(true),
      onSpeechEnd: () => setIsSpeaking(false),
      onConceptVerified: (conceptId) => {
        setVerifiedIds((prev) =>
          prev.includes(conceptId) ? prev : [...prev, conceptId]
        );
      },
      onConceptNeedsReinforcement: (conceptId) => {
        setReinforceIds((prev) =>
          prev.includes(conceptId) ? prev : [...prev, conceptId]
        );
      },
      onError: (errText) => setErrorBanner(errText),
    });

    controllerRef.current = controller;

    return () => {
      if (micSessionRef.current) {
        micSessionRef.current.stop();
        micSessionRef.current = null;
      }
      controller.stopSession();
    };
  }, [visible]);

  useEffect(() => {
    if (callStatus === CallStatus.FINISHED && messages.length > 0) {
      if (micSessionRef.current) {
        micSessionRef.current.stop();
        micSessionRef.current = null;
      }
      setIsListeningMic(false);
      handleFinalizeEvaluation(messages, verifiedIds);
    }
  }, [callStatus, handleFinalizeEvaluation, messages, verifiedIds]);

  const handleStartCall = async () => {
    setErrorBanner(null);
    setMessages([]);
    setVerifiedIds([]);
    setReinforceIds([]);
    if (micSessionRef.current) {
      micSessionRef.current.stop();
      micSessionRef.current = null;
    }
    setIsListeningMic(false);

    await controllerRef.current?.startSession({
      studentName,
      grade,
      examAmbition,
      hobbies,
      planTier,
      concepts,
      vapiPublicKey,
    });
  };

  const handleToggleMic = () => {
    if (isListeningMic) {
      micSessionRef.current?.stop();
      micSessionRef.current = null;
      setIsListeningMic(false);
    } else {
      setIsListeningMic(true);
      setErrorBanner(null);

      const session = startNativeMicSpeechRecognition({
        onTranscript: (spokenText) => {
          setDraftResponse(spokenText);
        },
        onEnd: () => {
          setIsListeningMic(false);
          micSessionRef.current = null;
        },
        onError: (errMessage) => {
          setErrorBanner(errMessage);
          setIsListeningMic(false);
          micSessionRef.current = null;
        },
      });

      micSessionRef.current = session;
    }
  };

  const handleSendAnswer = () => {
    const trimmed = draftResponse.trim();
    if (!trimmed) return;
    if (isListeningMic) {
      micSessionRef.current?.stop();
      micSessionRef.current = null;
      setIsListeningMic(false);
    }
    controllerRef.current?.submitStudentResponse(trimmed);
    setDraftResponse('');
  };

  const handleAppendKeywordPill = (keyword: string) => {
    setDraftResponse((prev) =>
      prev.length > 0 ? `${prev} ${keyword}` : keyword
    );
  };

  const lastMessage = messages[messages.length - 1];
  const activeConcept =
    concepts.find(
      (c) =>
        !verifiedIds.includes(c.conceptId) &&
        !reinforceIds.includes(c.conceptId)
    ) ?? concepts[0];

  return (
    <Modal animationType="slide" onRequestClose={onClose} visible={visible}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Top Header & Plan Mode Pill */}
          <View style={styles.headerRow}>
            <View style={styles.flexOne}>
              <ThemedText variant="sectionHeader">
                End-of-Day Socratic Viva ({examAmbition})
              </ThemedText>
              <ThemedText style={styles.headerSubtitle} variant="caption">
                {planTier === 'premium'
                  ? 'Live AI Voice Teacher • 3-Layer Socratic Mastery Probe'
                  : 'Standard Voice Dictation • 3-Zone Anchor Verifier'}
              </ThemedText>
            </View>

            <View style={styles.headerRightActions}>
              {/* Speaker Mute/Unmute toggle button */}
              <Pressable
                accessibilityLabel={isAudioMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
                onPress={() => {
                  const nextMuted = !isAudioMuted;
                  setIsAudioMuted(nextMuted);
                  controllerRef.current?.setMuted(nextMuted);
                }}
                style={[
                  styles.headerIconBtn,
                  isAudioMuted && styles.headerIconBtnActive,
                ]}
              >
                <Ionicons
                  color={
                    isAudioMuted ? Colors.light.error : Colors.light.textPrimary
                  }
                  name={isAudioMuted ? 'volume-mute-outline' : 'volume-high-outline'}
                  size={18}
                />
              </Pressable>

              {/* Close Button */}
              <Pressable onPress={onClose} style={styles.closeButton}>
                <Ionicons
                  color={Colors.light.textPrimary}
                  name="close"
                  size={18}
                />
                <ThemedText variant="caption">Close</ThemedText>
              </Pressable>
            </View>
          </View>

          {/* Zero-Lag 3-VPS Micro-Card Concept Buffer */}
          <View style={styles.microCardSection}>
            <ThemedText style={styles.sectionLabel} variant="caption">
              CONCEPT VERIFICATION BUFFER ({verifiedIds.length}/{concepts.length}{' '}
              MASTERED)
            </ThemedText>
            <ScrollView
              contentContainerStyle={styles.microCardRow}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {concepts.map((concept, idx) => {
                const isVerified = verifiedIds.includes(concept.conceptId);
                const isFlagged = reinforceIds.includes(concept.conceptId);
                return (
                  <View
                    key={concept.conceptId}
                    style={[
                      styles.microCard,
                      isVerified && styles.microCardVerified,
                      isFlagged && styles.microCardFlagged,
                    ]}
                  >
                    <ThemedText style={styles.microCardIndex} variant="caption">
                      #{idx + 1}
                    </ThemedText>
                    <ThemedText
                      numberOfLines={1}
                      style={styles.microCardTitle}
                      variant="bodySemiBold"
                    >
                      {concept.conceptTitle}
                    </ThemedText>
                    <View style={styles.cardStatusRow}>
                      <Ionicons
                        color={
                          isVerified
                            ? Colors.light.success
                            : isFlagged
                            ? Colors.light.warning
                            : Colors.light.secondary
                        }
                        name={
                          isVerified
                            ? 'checkmark-circle-outline'
                            : isFlagged
                            ? 'alert-circle-outline'
                            : 'radio-button-on-outline'
                        }
                        size={13}
                      />
                      <ThemedText
                        style={
                          isVerified
                            ? styles.successText
                            : isFlagged
                            ? styles.warningText
                            : styles.headerSubtitle
                        }
                        variant="caption"
                      >
                        {isVerified
                          ? 'VERIFIED'
                          : isFlagged
                          ? 'REVIEW QUEUED'
                          : 'PROBING...'}
                      </ThemedText>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>

          {errorBanner ? (
            <View style={styles.errorBanner}>
              <ThemedText style={styles.errorBannerText} variant="caption">
                {errorBanner}
              </ThemedText>
            </View>
          ) : null}

          {/* Dual Persona Stage */}
          <View style={styles.personaStage}>
            <View style={styles.personaCard}>
              <Animated.View
                style={[
                  styles.avatarCircle,
                  { transform: [{ scale: pulseAnim }] },
                ]}
              >
                <ThemedText style={styles.avatarInitials} variant="sectionHeader">
                  AI
                </ThemedText>
              </Animated.View>
              <ThemedText style={styles.personaName} variant="bodySemiBold">
                Solvmate Socratic Teacher
              </ThemedText>
              <ThemedText style={styles.personaStateText} variant="caption">
                {isSpeaking
                  ? 'Speaking question...'
                  : callStatus === CallStatus.ACTIVE
                  ? 'Listening for your explanation...'
                  : "Ready to verify today's concepts"}
              </ThemedText>
            </View>

            <View style={styles.personaCard}>
              <View style={styles.studentAvatarCircle}>
                <ThemedText style={styles.avatarInitials} variant="sectionHeader">
                  {studentName.slice(0, 2).toUpperCase()}
                </ThemedText>
              </View>
              <ThemedText style={styles.personaName} variant="bodySemiBold">
                {studentName} (Class {grade})
              </ThemedText>
              <ThemedText style={styles.personaStateText} variant="caption">
                Target: {examAmbition} Foundation
              </ThemedText>
            </View>
          </View>

          {/* Live Subtitle & Socratic Prompt Transcript Box */}
          <View style={styles.transcriptBox}>
            {lastMessage ? (
              <>
                <ThemedText style={styles.transcriptSpeakerLabel} variant="caption">
                  {lastMessage.role === 'assistant'
                    ? 'AI TEACHER:'
                    : `${studentName.toUpperCase()}:`}
                </ThemedText>
                <ThemedText style={styles.transcriptContent} variant="body">
                  {lastMessage.content}
                </ThemedText>
              </>
            ) : (
              <ThemedText style={styles.transcriptPlaceholder} variant="body">
                Tap &ldquo;Start End-of-Day Oral Viva&rdquo; below. The AI
                Teacher will probe each concept across 3 Socratic layers until
                every formula and exam trap is verified.
              </ThemedText>
            )}
          </View>

          {/* Quick Scientific Term & Formula Helper Bar */}
          {callStatus === CallStatus.ACTIVE && activeConcept ? (
            <View style={styles.keywordHelperSection}>
              <ThemedText style={styles.sectionLabel} variant="caption">
                TAP TO INSERT FORMULA OR KEYWORD INTO YOUR SPOKEN EXPLANATION:
              </ThemedText>
              <View style={styles.keywordPillRow}>
                {activeConcept.requiredKeywords.map((kw) => (
                  <Pressable
                    key={kw}
                    onPress={() => handleAppendKeywordPill(kw)}
                    style={styles.keywordPill}
                  >
                    <ThemedText style={styles.keywordPillText} variant="caption">
                      + {kw}
                    </ThemedText>
                  </Pressable>
                ))}
                <Pressable
                  onPress={() =>
                    handleAppendKeywordPill(activeConcept.coreFormulaOrLaw)
                  }
                  style={styles.keywordPill}
                >
                  <ThemedText style={styles.keywordPillText} variant="caption">
                    + {activeConcept.coreFormulaOrLaw}
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          ) : null}

          {/* Voice Dictation / Spoken Response Input Bar */}
          {callStatus === CallStatus.ACTIVE ? (
            <View style={styles.inputSection}>
              <View style={styles.inputRow}>
                {/* Live Mic Dictation Button */}
                <Pressable
                  accessibilityLabel={
                    isListeningMic
                      ? 'Stop microphone listening'
                      : 'Start microphone dictation'
                  }
                  onPress={handleToggleMic}
                  style={[
                    styles.micButton,
                    isListeningMic && styles.micButtonActive,
                  ]}
                >
                  <Animated.View
                    style={{ transform: [{ scale: micPulseAnim }] }}
                  >
                    <Ionicons
                      color={
                        isListeningMic ? Colors.light.card : Colors.light.primary
                      }
                      name={isListeningMic ? 'mic' : 'mic-outline'}
                      size={20}
                    />
                  </Animated.View>
                </Pressable>

                <TextInput
                  multiline
                  onChangeText={setDraftResponse}
                  placeholder={
                    isListeningMic
                      ? 'Listening to your microphone...'
                      : 'Tap mic to dictate or type explanation...'
                  }
                  placeholderTextColor={Colors.light.textSubdued}
                  style={styles.textInput}
                  value={draftResponse}
                />
                <Pressable onPress={handleSendAnswer} style={styles.sendButton}>
                  <ThemedText style={styles.sendButtonText} variant="bodySemiBold">
                    Submit
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          ) : null}

          {/* Call Action Controls (Start / End Viva) */}
          <View style={styles.footerControls}>
            {callStatus !== CallStatus.ACTIVE ? (
              <Pressable onPress={handleStartCall} style={styles.startCallButton}>
                <Ionicons
                  color={Colors.light.card}
                  name="mic-outline"
                  size={18}
                />
                <ThemedText style={styles.startCallButtonText} variant="bodySemiBold">
                  {callStatus === CallStatus.CONNECTING
                    ? 'Connecting Socratic Teacher...'
                    : 'Start End-of-Day Oral Viva'}
                </ThemedText>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => controllerRef.current?.stopSession()}
                style={styles.endCallButton}
              >
                <Ionicons
                  color={Colors.light.card}
                  name="checkmark-done"
                  size={18}
                />
                <ThemedText style={styles.endCallButtonText} variant="bodySemiBold">
                  Finish & Grade Viva Now
                </ThemedText>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  flexOne: {
    flex: 1,
  },
  container: {
    padding: Spacing.lg,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headerSubtitle: {
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  headerIconBtn: {
    padding: Spacing.xs,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtnActive: {
    backgroundColor: Colors.light.errorBg,
    borderColor: Colors.light.error,
  },
  closeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceMuted,
    gap: 4,
  },
  microCardSection: {
    gap: Spacing.xs,
  },
  sectionLabel: {
    color: Colors.light.textSecondary,
    fontWeight: '700',
  },
  microCardRow: {
    gap: Spacing.sm,
  },
  microCard: {
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    minWidth: 155,
    gap: 2,
  },
  microCardVerified: {
    borderColor: Colors.light.success,
    backgroundColor: Colors.light.successBg,
  },
  microCardFlagged: {
    borderColor: Colors.light.warning,
    backgroundColor: Colors.light.warningBg,
  },
  microCardIndex: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  microCardTitle: {
    color: Colors.light.textPrimary,
  },
  cardStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  successText: {
    color: Colors.light.success,
    fontWeight: '700',
  },
  warningText: {
    color: Colors.light.warning,
    fontWeight: '700',
  },
  errorBanner: {
    padding: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.errorBg,
    borderWidth: 1,
    borderColor: Colors.light.error,
  },
  errorBannerText: {
    color: Colors.light.error,
  },
  personaStage: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  personaCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.light.border,
    ...Shadows.sm,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  studentAvatarCircle: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  avatarInitials: {
    color: Colors.light.card,
  },
  personaName: {
    color: Colors.light.textPrimary,
    textAlign: 'center',
  },
  personaStateText: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
    marginTop: 2,
  },
  transcriptBox: {
    padding: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.border,
    minHeight: 110,
    justifyContent: 'center',
    gap: 4,
  },
  transcriptSpeakerLabel: {
    color: Colors.light.primary,
    fontWeight: '700',
  },
  transcriptContent: {
    color: Colors.light.textPrimary,
  },
  transcriptPlaceholder: {
    color: Colors.light.textSecondary,
    textAlign: 'center',
  },
  keywordHelperSection: {
    gap: Spacing.xs,
  },
  keywordPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  keywordPill: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
  },
  keywordPillText: {
    color: Colors.light.primary,
    fontWeight: '600',
  },
  inputSection: {
    gap: Spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  micButton: {
    width: 48,
    height: 48,
    borderRadius: Radii.pill,
    backgroundColor: Colors.light.primaryLight,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButtonActive: {
    backgroundColor: Colors.light.primary,
  },
  textInput: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    color: Colors.light.textPrimary,
    ...Typography.body,
  },
  sendButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primary,
  },
  sendButtonText: {
    color: Colors.light.card,
  },
  footerControls: {
    marginTop: Spacing.xs,
  },
  startCallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.primary,
  },
  startCallButtonText: {
    color: Colors.light.card,
  },
  endCallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.md,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.error,
  },
  endCallButtonText: {
    color: Colors.light.card,
  },
});
