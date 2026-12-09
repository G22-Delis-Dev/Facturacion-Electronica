import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../theme';

export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return (
    <View style={s.box}>
      <Text style={s.text}>{message}</Text>
      {onRetry ? (
        <TouchableOpacity onPress={onRetry}><Text style={s.retry}>Reintentar</Text></TouchableOpacity>
      ) : null}
    </View>
  );
}
const s = StyleSheet.create({
  box: {
    backgroundColor: '#FDECEA', borderLeftWidth: 4, borderLeftColor: theme.colors.danger,
    padding: theme.spacing.md, borderRadius: theme.radius, marginVertical: theme.spacing.sm,
  },
  text: { color: theme.colors.danger },
  retry: { color: theme.colors.primary, fontWeight: '700', marginTop: theme.spacing.sm },
});
