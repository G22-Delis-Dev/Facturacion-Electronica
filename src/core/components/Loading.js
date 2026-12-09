import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';

export default function Loading({ text }) {
  return (
    <View style={s.box}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      {text ? <Text style={s.text}>{text}</Text> : null}
    </View>
  );
}
const s = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: theme.spacing.lg },
  text: { marginTop: theme.spacing.sm, color: theme.colors.muted },
});
