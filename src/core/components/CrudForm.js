import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import FormField from './FormField';
import Button from './Button';
import ErrorMessage from './ErrorMessage';
import { validate } from '../validators';
import { theme } from '../theme';

// fields: [{ key, label, rules, keyboardType, multiline, secureTextEntry, autoCapitalize }]
export default function CrudForm({ fields, initial = {}, submitLabel = 'Guardar', onSubmit, onFieldBlur, hint }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.key, initial[f.key] != null ? String(initial[f.key]) : '']))
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState(null);

  const submit = async () => {
    const errs = validate(fields, values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      setSaving(true);
      setApiError(null);
      await onSubmit(values);
    } catch (e) {
      setApiError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      {fields.map((f) => (
        <FormField
          key={f.key}
          label={f.label}
          value={values[f.key]}
          error={errors[f.key]}
          keyboardType={f.keyboardType}
          multiline={f.multiline}
          secureTextEntry={f.secureTextEntry}
          autoCapitalize={f.autoCapitalize}
          onChangeText={(t) => setValues((v) => ({ ...v, [f.key]: t }))}
          onBlur={() => onFieldBlur && onFieldBlur(f.key, values, setValues)}
        />
      ))}
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
      <ErrorMessage message={apiError} />
      <Button title={submitLabel} onPress={submit} loading={saving} />
    </ScrollView>
  );
}
const s = StyleSheet.create({
  container: { padding: theme.spacing.md },
  hint: { color: theme.colors.accent, marginBottom: theme.spacing.sm },
});
