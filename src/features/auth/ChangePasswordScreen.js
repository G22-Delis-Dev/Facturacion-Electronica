import React, { useState } from 'react';
import { Alert } from 'react-native';
import AuthScreen from './AuthScreen';
import FormField from '../../core/components/FormField';
import Button from '../../core/components/Button';
import ErrorMessage from '../../core/components/ErrorMessage';
import { useAuth } from '../../core/AuthContext';
import { minLength, required, sameAs, validate } from '../../core/validators';
import { changePassword } from './authService';

const FIELDS = [
  { key: 'current', rules: [required] },
  { key: 'next', rules: [required, minLength(6)] },
  { key: 'confirm', rules: [required, sameAs((v) => v.next, 'Las claves no coinciden')] },
];

export default function ChangePasswordScreen({ navigation }) {
  const { mustChange, markMustChange, signOut } = useAuth();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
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
      await changePassword(form.current, form.next);
      await markMustChange(false);
      Alert.alert('Clave actualizada', 'Tu clave se cambió correctamente.');
      if (navigation.canGoBack()) navigation.goBack();
    } catch (e) {
      setApiError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen
      title="Cambiar clave"
      subtitle={mustChange ? 'Entraste con una clave temporal. Debes cambiarla para continuar.' : undefined}
    >
      <FormField label={mustChange ? 'Clave temporal' : 'Clave actual'} value={form.current} error={errors.current} secureTextEntry onChangeText={set('current')} />
      <FormField label="Nueva clave" value={form.next} error={errors.next} secureTextEntry onChangeText={set('next')} />
      <FormField label="Repetir nueva clave" value={form.confirm} error={errors.confirm} secureTextEntry onChangeText={set('confirm')} />
      <ErrorMessage message={apiError} />
      <Button title="Guardar nueva clave" onPress={submit} loading={loading} />
      {mustChange ? <Button title="Cerrar sesión" variant="outline" onPress={signOut} /> : null}
    </AuthScreen>
  );
}
