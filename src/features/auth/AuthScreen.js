import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '../../core/theme';

// Contenedor común de las pantallas de acceso (login, registro, recuperar).
export default function AuthScreen({ title, subtitle, children }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.head}>
          <Text style={s.title}>{title}</Text>
          {subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const s = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: theme.spacing.lg, backgroundColor: theme.colors.paper },
  head: { marginBottom: theme.spacing.lg },
  title: { fontSize: 28, fontWeight: '800', color: theme.colors.ink },
  sub: { color: theme.colors.muted, marginTop: 6, fontSize: 15 },
});
