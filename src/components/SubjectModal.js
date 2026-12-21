/**
 * Modal form to add a new academic course/subject with live validation.
 */

import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { validateSubjectInput } from '../utils/validation';

export default function SubjectModal({
  visible,
  existingSubjects,
  onSave,
  onClose,
}) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [targetHours, setTargetHours] = useState('10');
  const [error, setError] = useState('');

  const resetAndClose = () => {
    setCode('');
    setName('');
    setTargetHours('10');
    setError('');
    onClose();
  };

  const handleSubmit = async () => {
    const check = validateSubjectInput(code, name, existingSubjects);
    if (!check.isValid) {
      setError(check.error);
      return;
    }

    const hours = Number(targetHours);
    if (Number.isNaN(hours) || hours < 1 || hours > 100) {
      setError('Weekly/unit study goal must be between 1 and 100 hours.');
      return;
    }

    const created = await onSave({
      code: check.cleanCode,
      name: check.cleanName,
      targetHours: hours,
    });
    if (created) {
      resetAndClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={resetAndClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Add Course / Subject</Text>
            <TouchableOpacity onPress={resetAndClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>Course Code *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., TICT4233"
            placeholderTextColor={COLORS.textMuted}
            value={code}
            onChangeText={(text) => {
              setCode(text);
              if (error) setError('');
            }}
            autoCapitalize="characters"
            maxLength={14}
          />

          <Text style={styles.label}>Subject Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Information Security"
            placeholderTextColor={COLORS.textMuted}
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (error) setError('');
            }}
            maxLength={45}
          />

          <Text style={styles.label}>Target Study Goal (Hours)</Text>
          <TextInput
            style={styles.input}
            placeholder="10"
            placeholderTextColor={COLORS.textMuted}
            value={targetHours}
            onChangeText={setTargetHours}
            keyboardType="numeric"
            maxLength={3}
          />

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={resetAndClose}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSubmit}
              activeOpacity={0.85}
            >
              <Text style={styles.saveText}>Add Subject</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 5, 5, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  sheet: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.floating,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.iconCircleBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.dangerSoft,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.md,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.danger,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    marginTop: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.sm,
    marginTop: SPACING.xl,
  },
  cancelBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.iconCircleBg,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  saveBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.fbBlue,
  },
  saveText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textOnBlue,
  },
});
