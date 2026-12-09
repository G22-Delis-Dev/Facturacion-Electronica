import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { theme } from '../theme';

export default function Button({ title, onPress, loading, disabled, variant = 'primary', style }) {
  const outline = variant === 'outline';
  const danger = variant === 'danger';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading || disabled}
      activeOpacity={0.8}
      style={[s.btn, outline && s.outline, danger && s.danger, (loading || disabled) && s.off, style]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? theme.colors.primary : '#fff'} />
      ) : (
        <Text style={[s.text, outline && { color: theme.colors.primary }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}
const s = StyleSheet.create({
  btn: {
    backgroundColor: theme.colors.primary, paddingVertical: 14, borderRadius: theme.radius,
    alignItems: 'center', marginVertical: theme.spacing.xs,
  },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: theme.colors.primary },
  danger: { backgroundColor: theme.colors.danger },
  off: { opacity: 0.6 },
  text: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
