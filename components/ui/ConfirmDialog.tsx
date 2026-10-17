import React from 'react';
import {
  Modal,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Colors, Radii, Shadows, Spacing } from '@/constants/theme';
import { Button } from './Button';
import { ThemedText } from './ThemedText';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <TouchableWithoutFeedback onPress={onCancel}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.dialogCard, Shadows.lg]}>
              <ThemedText variant="sectionHeader" style={styles.title}>
                {title}
              </ThemedText>
              <ThemedText
                variant="body"
                color={Colors.light.textSecondary}
                style={styles.description}
              >
                {description}
              </ThemedText>
              <View style={styles.actionRow}>
                <Button
                  title={cancelLabel}
                  variant="outline"
                  onPress={onCancel}
                  disabled={loading}
                  style={styles.button}
                />
                <Button
                  title={confirmLabel}
                  variant={destructive ? 'destructive' : 'primary'}
                  onPress={onConfirm}
                  loading={loading}
                  style={styles.button}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: `${Colors.light.textPrimary}66`,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Colors.light.card,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  title: {
    marginBottom: Spacing.sm,
  },
  description: {
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.md,
  },
  button: {
    flex: 1,
  },
});
