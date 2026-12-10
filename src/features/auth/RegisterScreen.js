import React, { useState } from 'react';
import { Alert } from 'react-native';
import AuthScreen from './AuthScreen';
import FormField from '../../core/components/FormField';
import Button from '../../core/components/Button';
import ErrorMessage from '../../core/components/ErrorMessage';
import { email, minLength, required, sameAs, validate } from '../../core/validators';
import { register } from './authService';

const FIELDS = [
  { key: 'nombre', rules: [required] },
  { key: 'apellido', rules: [required] },
  { key: 'email', rules: [required, email] },
  { key: 'password', rules: [required, minLength(6)] },
  { key: 'confirm', rules: [required, sameAs((v) => v.password, 'Las claves no coinciden')] },
];

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({ nombre: '', apellido: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const set = (k) => (t) => setForm({ ...form, [k]: t });

  const submit = async () => {
    const errs = validate(FIELDS, form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      setLoading(true); setApiError(null);
      await register({ nombre: form.nombre.trim(), apellido: form.apellido.trim(), email: form.email.trim(), password: form.password });
      Alert.alert('Cuenta creada', 'Ya puedes iniciar sesión.');
      navigation.navigate('Login');
    } catch (e) {
      setApiError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen title="Crear cuenta">
      <FormField label="Nombre" value={form.nombre} error={errors.nombre} autoCapitalize="words" onChangeText={set('nombre')} />
      <FormField label="Apellido" value={form.apellido} error={errors.apellido} autoCapitalize="words" onChangeText={set('apellido')} />
      <FormField label="Correo" value={form.email} error={errors.email} keyboardType="email-address" onChangeText={set('email')} />
      <FormField label="Clave" value={form.password} error={errors.password} secureTextEntry onChangeText={set('password')} />
      <FormField label="Repetir clave" value={form.confirm} error={errors.confirm} secureTextEntry onChangeText={set('confirm')} />
      <ErrorMessage message={apiError} />
      <Button title="Crear cuenta" onPress={submit} loading={loading} />
      <Button title="Volver al inicio de sesión" variant="outline" onPress={() => navigation.navigate('Login')} />
    </AuthScreen>
  );
}
