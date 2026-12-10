import React, { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import AuthScreen from './AuthScreen';
import FormField from '../../core/components/FormField';
import Button from '../../core/components/Button';
import ErrorMessage from '../../core/components/ErrorMessage';
import { useAuth } from '../../core/AuthContext';
import { email, required, validate } from '../../core/validators';
import { login } from './authService';
import { theme } from '../../core/theme';

const FIELDS = [
  { key: 'email', rules: [required, email] },
  { key: 'password', rules: [required] },
];

export default function LoginScreen({ navigation }) {
  const { signIn, markMustChange } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const submit = async () => {
    const errs = validate(FIELDS, form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      setLoading(true); setApiError(null);
      const { token, user, mustChange } = await login(form.email.trim(), form.password);
      // El API indica si entró con clave temporal (debe_cambiar_clave): solo entonces se obliga a cambiarla.
      await markMustChange(mustChange);
      await signIn(token, user);
    } catch (e) {
      setApiError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen title="Iniciar sesión" subtitle="Entra con tu cuenta para emitir y consultar facturas.">
      <FormField label="Correo" value={form.email} error={errors.email} keyboardType="email-address"
        onChangeText={(t) => setForm({ ...form, email: t })} />
      <FormField label="Clave" value={form.password} error={errors.password} secureTextEntry
        onChangeText={(t) => setForm({ ...form, password: t })} />
      <ErrorMessage message={apiError} />
      <Button title="Entrar" onPress={submit} loading={loading} />
      <TouchableOpacity onPress={() => navigation.navigate('Forgot')} style={{ marginTop: theme.spacing.md }}>
        <Text style={{ color: theme.colors.primary, textAlign: 'center', fontWeight: '600' }}>Olvidé mi clave</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{ marginTop: theme.spacing.md }}>
        <Text style={{ color: theme.colors.ink, textAlign: 'center' }}>¿No tienes cuenta? <Text style={{ fontWeight: '700' }}>Crear cuenta</Text></Text>
      </TouchableOpacity>
    </AuthScreen>
  );
}
