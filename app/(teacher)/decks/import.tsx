import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radii, Shadows, Spacing, Typography } from '@/constants/theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CognitiveLevelBadge } from '@/components/learning/CognitiveLevelBadge';
import {
  parsePipeSeparatedQuestions,
  PipeImportFormatVersion,
  PipeImportParseResult,
} from '@/lib/parsers/pipe-parser';
import {
  DeckWithStats,
  fetchTeacherDecks,
  saveParsedQuestionsToDeck,
} from '@/lib/api/decks';
import { useAuth } from '@/lib/auth-context';

const SAMPLE_V2_NEET_JEE = `#SOLVMATE_IMPORT_V2
MCQ|Which cellular organelle is responsible for generating ATP through oxidative phosphorylation in eukaryotic cells?|A|Mitochondria;Ribosome;Golgi Apparatus;Lysosome|Mitochondria produce the majority of cellular ATP via the electron transport chain on the inner cristae membrane.|Powerhouse of the cell;Contains its own circular DNA|1|bio_cell_bio;bio_energetics|bio_energetics::Identifies organelle::1;bio_cell_bio::Double membrane organelle
ONE_WORD|What is the SI unit of electric potential difference and electromotive force (EMF)?|volt|volts;v;joule per coulomb;j/c|One volt is the potential difference across a conductor when a current of one ampere dissipates one watt of power.|Named after Alessandro Volta;Equivalent to 1 J/C|2|phy_current_electricity|phy_current_electricity::SI unit definition::1
MCQ|An object travels along a circular path of radius R at constant speed v. What can be concluded about its acceleration?|A|Acceleration is non-zero and directed towards the center;Acceleration is strictly zero;Acceleration is tangential to the path;Net force is zero|Because velocity is a vector\\, changing direction produces centripetal acceleration a = v²/R pointing towards the center.|Velocity includes magnitude and direction;Force sustains circular curvature|3|phy_circular_motion;phy_kinematics|phy_circular_motion::Centripetal acceleration direction::2;phy_kinematics::Vector velocity variation::1
LONG_ANSWER|Explain why the inner mitochondrial membrane is heavily folded into cristae whereas the outer membrane is relatively smooth.|The inner membrane folds into cristae to dramatically increase surface area for ATP synthase complexes and electron transport chain enzymes.||Folded cristae provide surface area|Surface area to volume ratio|4|bio_cell_bio;bio_energetics|bio_energetics::Mentions surface area increase::2;bio_energetics::Connects to ATP synthase complexes::2`;

const SAMPLE_V1_LEGACY = `#SOLVMATE_IMPORT_V1
MCQ|Which cellular organelle produces ATP?|Mitochondria|Mitochondria;Ribosome;Golgi Apparatus|Produces cellular ATP via oxidative phosphorylation.|Powerhouse of the cell
ONE_WORD|What is the SI unit of force?|Newton|newton;n;kg m/s2|One Newton equals 1 kg*m/s^2.|F = ma`;

export default function TeacherImportScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ deckId?: string }>();
  const { user } = useAuth();

  const [decks, setDecks] = useState<DeckWithStats[]>([]);
  const [selectedDeckId, setSelectedDeckId] = useState<string>(params.deckId || '');
  const [formatVersion, setFormatVersion] = useState<PipeImportFormatVersion>('V2');
  const [rawText, setRawText] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoadingDecks, setIsLoadingDecks] = useState<boolean>(true);

  // Load available decks for the target selector
  useEffect(() => {
    async function loadDecks() {
      setIsLoadingDecks(true);
      try {
        const list = await fetchTeacherDecks(user?.id);
        setDecks(list);
        if (!selectedDeckId && list.length > 0) {
          setSelectedDeckId(list[0].id);
        }
      } catch (err) {
        console.warn('[TeacherImportScreen] Failed to load decks:', err);
      } finally {
        setIsLoadingDecks(false);
      }
    }
    loadDecks();
  }, [user?.id, selectedDeckId]);

  // Real-time parsing using pure TypeScript parser from Spec 05
  const parseResult: PipeImportParseResult | null = useMemo(() => {
    if (!rawText.trim()) return null;
    return parsePipeSeparatedQuestions(rawText, {
      formatVersion,
    });
  }, [rawText, formatVersion]);

  const selectedDeck = decks.find((d) => d.id === selectedDeckId);

  const handleLoadSample = (version: 'V1' | 'V2') => {
    setFormatVersion(version);
    setRawText(version === 'V2' ? SAMPLE_V2_NEET_JEE : SAMPLE_V1_LEGACY);
  };

  const handleSaveToDeck = async () => {
    if (!selectedDeckId) {
      Alert.alert('Select a Deck', 'Please select a destination deck to save these questions.');
      return;
    }

    if (!parseResult || !parseResult.isValid || parseResult.validRows.length === 0) {
      Alert.alert('Validation Incomplete', 'Please fix all row errors before saving to your deck.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await saveParsedQuestionsToDeck(selectedDeckId, parseResult.validRows);
      Alert.alert(
        'Import Successful',
        `Successfully saved ${res.count} validated question(s) to "${selectedDeck?.title || 'Selected Deck'}".`,
        [
          {
            text: 'View Decks',
            onPress: () => router.replace('/(teacher)/decks' as any),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to save questions to deck. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              style={styles.backBtn}
              hitSlop={12}
            >
              <Ionicons name="arrow-back" size={22} color={Colors.light.primary} />
            </Pressable>
            <View style={styles.headerTextGroup}>
              <ThemedText variant="screenTitle" style={styles.title}>
                Pipe Question Importer
              </ThemedText>
              <ThemedText variant="body" color={Colors.light.textSecondary}>
                Character-aware parser supporting escaping rules: \| (pipe), \; (semicolon), and \n (newline).
              </ThemedText>
            </View>
          </View>

          {/* Target Deck Selector Card */}
          <Card style={styles.deckSelectCard}>
            <ThemedText variant="caption" style={styles.cardSectionLabel}>
              Destination Assessment Deck *
            </ThemedText>
            {isLoadingDecks ? (
              <ActivityIndicator size="small" color={Colors.light.primary} />
            ) : decks.length === 0 ? (
              <ThemedText variant="body" color={Colors.light.error}>
                No decks found. Please create a deck first.
              </ThemedText>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.deckChipRow}>
                {decks.map((deck) => {
                  const isSelected = deck.id === selectedDeckId;
                  return (
                    <Pressable
                      key={deck.id}
                      onPress={() => setSelectedDeckId(deck.id)}
                      style={[styles.deckChip, isSelected && styles.deckChipSelected]}
                    >
                      <Ionicons
                        name={isSelected ? 'checkmark-circle' : 'layers-outline'}
                        size={15}
                        color={isSelected ? Colors.light.primary : Colors.light.textSecondary}
                      />
                      <ThemedText
                        variant="caption"
                        color={isSelected ? Colors.light.primary : Colors.light.textPrimary}
                        style={isSelected ? styles.chipTextSelected : styles.chipText}
                        numberOfLines={1}
                      >
                        {deck.title}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
          </Card>

          {/* Format Version Selector & Sample Loaders */}
          <Card style={styles.formatCard}>
            <View style={styles.formatHeaderRow}>
              <ThemedText variant="caption" style={styles.cardSectionLabel}>
                Import Format Version
              </ThemedText>

              {/* Sample Loader Buttons */}
              <View style={styles.sampleBtnRow}>
                <Pressable
                  onPress={() => handleLoadSample('V2')}
                  style={styles.sampleBtn}
                >
                  <Ionicons name="sparkles" size={13} color={Colors.light.secondary} />
                  <ThemedText variant="caption" color={Colors.light.secondary} style={styles.sampleBtnText}>
                    Load V2 Sample (NEET/JEE)
                  </ThemedText>
                </Pressable>

                <Pressable
                  onPress={() => handleLoadSample('V1')}
                  style={[styles.sampleBtn, styles.sampleBtnSecondary]}
                >
                  <ThemedText variant="caption" color={Colors.light.textSecondary} style={styles.sampleBtnText}>
                    Load V1
                  </ThemedText>
                </Pressable>
              </View>
            </View>

            {/* Version Toggle Buttons */}
            <View style={styles.toggleRow}>
              <Pressable
                onPress={() => setFormatVersion('V2')}
                style={[styles.toggleBtn, formatVersion === 'V2' && styles.toggleBtnActive]}
              >
                <ThemedText
                  variant="caption"
                  color={formatVersion === 'V2' ? Colors.light.primary : Colors.light.textSecondary}
                  style={formatVersion === 'V2' ? styles.toggleTextActive : styles.toggleText}
                >
                  V2 Extended (9-Field)
                </ThemedText>
              </Pressable>

              <Pressable
                onPress={() => setFormatVersion('V1')}
                style={[styles.toggleBtn, formatVersion === 'V1' && styles.toggleBtnActive]}
              >
                <ThemedText
                  variant="caption"
                  color={formatVersion === 'V1' ? Colors.light.primary : Colors.light.textSecondary}
                  style={formatVersion === 'V1' ? styles.toggleTextActive : styles.toggleText}
                >
                  V1 Legacy (6-Field)
                </ThemedText>
              </Pressable>
            </View>

            <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.formatHelpText}>
              {formatVersion === 'V2'
                ? 'V2 Format: TYPE|Question|Answer|Options(;)|Explanation|Hints(;)|ThinkingLevel(1..5)|ConceptTags(;)|RubricCriteria(;)'
                : 'V1 Format: TYPE|Question|Answer|Options(;)|Explanation|Hints(;)'}
            </ThemedText>
          </Card>

          {/* Pipe Input Text Area */}
          <Card style={styles.inputCard}>
            <View style={styles.inputHeaderRow}>
              <ThemedText variant="caption" style={styles.cardSectionLabel}>
                Pipe-Delimited Input
              </ThemedText>
              {rawText.length > 0 && (
                <Pressable onPress={() => setRawText('')} hitSlop={8}>
                  <ThemedText variant="caption" color={Colors.light.error}>
                    Clear
                  </ThemedText>
                </Pressable>
              )}
            </View>

            <TextInput
              style={styles.textInputArea}
              placeholder={`Paste pipe-separated rows here...\n\nExample:\nMCQ|What is 2+2?|4|2;3;4;5|Basic addition||1|math_add|`}
              placeholderTextColor={Colors.light.textSubdued}
              value={rawText}
              onChangeText={setRawText}
              multiline
              numberOfLines={10}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </Card>

          {/* Row Validation Preview */}
          {parseResult && (
            <View style={styles.previewSection}>
              {/* Preview Stats Bar */}
              <View style={styles.previewStatsBar}>
                <View style={styles.statsLabelGroup}>
                  <ThemedText variant="sectionHeader">Row Validation Preview</ThemedText>
                  <ThemedText variant="caption" color={Colors.light.textSecondary}>
                    {parseResult.validRows.length + parseResult.invalidRows.length} total row(s) analyzed
                  </ThemedText>
                </View>

                <View style={styles.badgeRow}>
                  <View style={[styles.statBadge, { backgroundColor: Colors.light.successBg }]}>
                    <Ionicons name="checkmark-circle" size={14} color={Colors.light.success} />
                    <ThemedText variant="caption" color={Colors.light.success} style={styles.statBadgeText}>
                      {parseResult.validRows.length} Valid
                    </ThemedText>
                  </View>

                  {parseResult.invalidRows.length > 0 && (
                    <View style={[styles.statBadge, { backgroundColor: Colors.light.errorBg }]}>
                      <Ionicons name="alert-circle" size={14} color={Colors.light.error} />
                      <ThemedText variant="caption" color={Colors.light.error} style={styles.statBadgeText}>
                        {parseResult.invalidRows.length} Error{parseResult.invalidRows.length === 1 ? '' : 's'}
                      </ThemedText>
                    </View>
                  )}
                </View>
              </View>

              {/* List of Invalid Rows */}
              {parseResult.invalidRows.map((inv) => (
                <View key={`inv-${inv.rowNumber}`} style={styles.invalidCard}>
                  <View style={styles.rowHeader}>
                    <View style={styles.errorRowBadge}>
                      <ThemedText variant="caption" color={Colors.light.error} style={styles.boldText}>
                        Row {inv.rowNumber}
                      </ThemedText>
                    </View>
                    <ThemedText variant="caption" color={Colors.light.error} style={styles.boldText}>
                      Malformed Row
                    </ThemedText>
                  </View>

                  <ThemedText variant="caption" color={Colors.light.textSubdued} style={styles.rawLineText} numberOfLines={2}>
                    {inv.rawLine}
                  </ThemedText>

                  <View style={styles.errorList}>
                    {inv.errors.map((err, errIdx) => (
                      <View key={errIdx} style={styles.errorItem}>
                        <Ionicons name="close-circle" size={13} color={Colors.light.error} />
                        <ThemedText variant="caption" color={Colors.light.error} style={styles.errorItemText}>
                          {err}
                        </ThemedText>
                      </View>
                    ))}
                  </View>
                </View>
              ))}

              {/* List of Valid Rows */}
              {parseResult.validRows.map((row) => (
                <View key={`val-${row.rowNumber}`} style={styles.validCard}>
                  <View style={styles.rowHeader}>
                    <View style={styles.validRowBadge}>
                      <ThemedText variant="caption" color={Colors.light.success} style={styles.boldText}>
                        Row {row.rowNumber}
                      </ThemedText>
                    </View>

                    <View style={styles.typeTag}>
                      <ThemedText variant="caption" color={Colors.light.primary} style={styles.boldText}>
                        {row.questionType.toUpperCase()}
                      </ThemedText>
                    </View>

                    <CognitiveLevelBadge level={row.thinkingLevel} compact />
                  </View>

                  {/* Prompt Text */}
                  <ThemedText variant="bodySemiBold" color={Colors.light.textPrimary} numberOfLines={2}>
                    {row.promptText}
                  </ThemedText>

                  {/* Answer & Options Preview */}
                  <View style={styles.answerRow}>
                    <ThemedText variant="caption" color={Colors.light.textSecondary}>
                      Answer: <ThemedText variant="caption" style={styles.boldText}>{row.correctAnswer}</ThemedText>
                    </ThemedText>
                    {row.options.length > 0 && (
                      <ThemedText variant="caption" color={Colors.light.textSubdued}>
                        ({row.options.length} options)
                      </ThemedText>
                    )}
                  </View>

                  {/* Concept Tags & Rubrics */}
                  {(row.conceptTags.length > 0 || row.rubricCriteria.length > 0) && (
                    <View style={styles.tagsContainer}>
                      {row.conceptTags.map((tag, tIdx) => (
                        <View key={tIdx} style={styles.conceptTagPill}>
                          <ThemedText variant="caption" color={Colors.light.secondary} style={styles.tagText}>
                            #{tag}
                          </ThemedText>
                        </View>
                      ))}

                      {row.rubricCriteria.length > 0 && (
                        <View style={styles.rubricPill}>
                          <Ionicons name="list" size={12} color={Colors.light.info} />
                          <ThemedText variant="caption" color={Colors.light.info} style={styles.tagText}>
                            {row.rubricCriteria.length} criteria
                          </ThemedText>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Bottom Save Action */}
          <View style={styles.bottomBar}>
            <Button
              title={
                parseResult?.isValid && parseResult.validRows.length > 0
                  ? `Save ${parseResult.validRows.length} Questions to Deck`
                  : 'Fix Validation Errors to Save'
              }
              variant="primary"
              size="lg"
              disabled={!parseResult?.isValid || parseResult.validRows.length === 0}
              loading={isSaving}
              onPress={handleSaveToDeck}
              style={styles.saveButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
    gap: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  backBtn: {
    padding: Spacing.xs,
    marginTop: Spacing.xs,
  },
  headerTextGroup: {
    flex: 1,
    gap: Spacing.xs,
  },
  title: {
    color: Colors.light.primary,
  },
  deckSelectCard: {
    gap: Spacing.sm,
    backgroundColor: Colors.light.card,
  },
  cardSectionLabel: {
    fontWeight: '700',
    color: Colors.light.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deckChipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  deckChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.background,
    maxWidth: 240,
  },
  deckChipSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  chipText: {
    fontWeight: '500',
  },
  chipTextSelected: {
    fontWeight: '700',
  },
  formatCard: {
    gap: Spacing.sm,
    backgroundColor: Colors.light.card,
  },
  formatHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  sampleBtnRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  sampleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.light.secondaryLight,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.sm,
  },
  sampleBtnSecondary: {
    backgroundColor: Colors.light.surfaceMuted,
  },
  sampleBtnText: {
    fontWeight: '600',
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.light.surfaceMuted,
    borderRadius: Radii.md,
    padding: Spacing.xs,
    gap: Spacing.xs,
  },
  toggleBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: Radii.sm,
  },
  toggleBtnActive: {
    backgroundColor: Colors.light.card,
    ...Shadows.sm,
  },
  toggleText: {
    fontWeight: '500',
  },
  toggleTextActive: {
    fontWeight: '700',
  },
  formatHelpText: {
    marginTop: Spacing.xs,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
  },
  inputCard: {
    gap: Spacing.sm,
    backgroundColor: Colors.light.card,
  },
  inputHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textInputArea: {
    minHeight: 180,
    maxHeight: 280,
    backgroundColor: Colors.light.background,
    borderWidth: 1,
    borderColor: Colors.light.borderStrong,
    borderRadius: Radii.md,
    padding: Spacing.md,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    lineHeight: 18,
    color: Colors.light.textPrimary,
    textAlignVertical: 'top',
  },
  previewSection: {
    gap: Spacing.md,
  },
  previewStatsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsLabelGroup: {
    gap: Spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
  },
  statBadgeText: {
    fontWeight: '700',
  },
  validCard: {
    backgroundColor: Colors.light.successBg,
    borderWidth: 1,
    borderColor: Colors.light.success,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  invalidCard: {
    backgroundColor: Colors.light.errorBg,
    borderWidth: 1,
    borderColor: Colors.light.error,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  validRowBadge: {
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.success,
    paddingVertical: 2,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radii.sm,
  },
  errorRowBadge: {
    backgroundColor: Colors.light.card,
    borderWidth: 1,
    borderColor: Colors.light.error,
    paddingVertical: 2,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radii.sm,
  },
  typeTag: {
    backgroundColor: Colors.light.primaryLight,
    paddingVertical: 2,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radii.sm,
  },
  boldText: {
    fontWeight: '700',
  },
  rawLineText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
  },
  errorList: {
    gap: 4,
    marginTop: Spacing.xs,
  },
  errorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  errorItemText: {
    flex: 1,
    fontWeight: '600',
  },
  answerRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  conceptTagPill: {
    backgroundColor: Colors.light.secondaryLight,
    paddingVertical: 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
  },
  rubricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.light.infoBg,
    paddingVertical: 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.pill,
  },
  tagText: {
    fontWeight: '600',
    fontSize: 12,
  },
  bottomBar: {
    marginTop: Spacing.md,
  },
  saveButton: {
    width: '100%',
  },
});
