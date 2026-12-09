import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import AuthScreen from './AuthScreen';
import FormField from '../../core/components/FormField';
import Button from '../../core/components/Button';
import ErrorMessage from '../../core/components/ErrorMessage';
import { useAuth } from '../../core/AuthContext';
import { email, required, validate } from '../../core/validators';
import { recoverPassword } from './authService';
import { theme } from '../../core/theme';

export default function ForgotPasswordScreen({ navigation }) {
  const { markMustChange } = useAuth();
  const [value, setValue] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [tempPassword, setTempPassword] = useState(null);

  const submit = async () => {
    const errs = validate([{ key: 'email', rules: [required, email] }], { email: value });
    setError(errs.email || null);
    if (errs.email) return;
    try {
      setLoading(true); setApiError(null);
      const temp = await recoverPassword(value.trim());
      await markMustChange(true); // al entrar con la clave temporal se obliga a cambiarla
      setTempPassword(temp);
      Alert.alert('Clave temporal', `Tu clave temporal es: ${temp}\n\nAl iniciar sesión tendrás que cambiarla.`);
    } catch (e) {
      setApiError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen title="Recuperar clave" subtitle="Te mostraremos una clave temporal. Deberás cambiarla al entrar.">
      <FormField label="Correo" value={value} error={error} keyboardType="email-address" onChangeText={setValue} />
      <ErrorMessage message={apiError} />
      {tempPassword ? (
        <View style={s.box}>
          <Text style={s.label}>Clave temporal</Text>
          <Text selectable style={s.temp}>{tempPassword}</Text>
          <Text style={s.note}>Úsala para iniciar sesión; el siguiente paso será cambiarla.</Text>
        </View>
      ) : (
        <Button title="Obtener clave temporal" onPress={submit} loading={loading} />
      )}
      <Button title="Ir a iniciar sesión" variant="outline" onPress={() => navigation.navigate('Login')} />
    </AuthScreen>
  );
}
const s = StyleSheet.create({
  box: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.accent, borderRadius: theme.radius, padding: theme.spacing.md, marginBottom: theme.spacing.sm },
  label: { color: theme.colors.muted },
  temp: { fontSize: 24, fontWeight: '800', color: theme.colors.ink, marginVertical: 6 },
  note: { color: theme.colors.muted },
});
