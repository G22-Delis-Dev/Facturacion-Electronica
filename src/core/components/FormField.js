import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { theme } from '../theme';

export default function FormField({ label, error, style, ...inputProps }) {
  return (
    <View style={[s.wrap, style]}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={theme.colors.muted}
        autoCapitalize="none"
        {...inputProps}
        style={[s.input, error && s.inputError, inputProps.multiline && { height: 90, textAlignVertical: 'top' }]}
      />
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { marginBottom: theme.spacing.md },
  label: { color: theme.colors.ink, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border,
    borderRadius: theme.radius, paddingHorizontal: 12, paddingVertical: 11, fontSize: 16, color: theme.colors.ink,
  },
  inputError: { borderColor: theme.colors.danger },
  error: { color: theme.colors.danger, marginTop: 4, fontSize: 13 },
});
