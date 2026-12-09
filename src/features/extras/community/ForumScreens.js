import React, { useCallback, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../../core/components/Button';
import ErrorMessage from '../../../core/components/ErrorMessage';
import FormField from '../../../core/components/FormField';
import Loading from '../../../core/components/Loading';
import { minLength, required, validate } from '../../../core/validators';
import { theme } from '../../../core/theme';
import RemoteList from '../RemoteList';
import { forumService } from '../contentService';

export function ForumList({ navigation }) {
  return (
    <RemoteList
      fetcher={forumService.list}
      reloadOnFocus
      emptyText="Aún no hay preguntas. Sé el primero en preguntar."
      header={<Button title="Hacer una pregunta" onPress={() => navigation.navigate('NewThread')} />}
      renderItem={({ item }) => (
        <TouchableOpacity style={s.card} onPress={() => navigation.navigate('Thread', { id: item.id, titulo: item.titulo })}>
          <Text style={s.title}>{item.titulo}</Text>
          <Text style={s.muted}>{item.autor}{item.fecha ? ` · ${String(item.fecha).slice(0, 10)}` : ''}</Text>
          <Text style={s.replies}>{item.respuestas} respuesta(s)</Text>
        </TouchableOpacity>
      )}
    />
  );
}

export function NewThreadScreen({ navigation }) {
  const [form, setForm] = useState({ titulo: '', contenido: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState(null);

  const submit = async () => {
    const errs = validate(
      [{ key: 'titulo', rules: [required, minLength(5)] }, { key: 'contenido', rules: [required, minLength(10)] }],
      form
    );
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      setSaving(true); setApiError(null);
      await forumService.ask({ titulo: form.titulo.trim(), contenido: form.contenido.trim() });
      navigation.goBack();
    } catch (e) { setApiError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: theme.spacing.md }} keyboardShouldPersistTaps="handled">
      <FormField label="Título" value={form.titulo} error={errors.titulo} autoCapitalize="sentences" onChangeText={(t) => setForm({ ...form, titulo: t })} />
      <FormField label="Tu pregunta" value={form.contenido} error={errors.contenido} multiline autoCapitalize="sentences" onChangeText={(t) => setForm({ ...form, contenido: t })} />
      <ErrorMessage message={apiError} />
      <Button title="Publicar pregunta" onPress={submit} loading={saving} />
    </ScrollView>
  );
}

export function ThreadScreen({ route }) {
  const { id } = route.params;
  const [thread, setThread] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [text, setText] = useState('');
  const [textError, setTextError] = useState(null);
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const result = await forumService.get(id);
      setThread(result.thread); setReplies(result.replies);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const send = async () => {
    const errs = validate([{ key: 'text', rules: [required, minLength(2)] }], { text });
    setTextError(errs.text || null);
    if (errs.text) return;
    try {
      setSending(true); setError(null);
      await forumService.reply(id, text.trim());
      setText('');
      const result = await forumService.get(id);
      setReplies(result.replies);
    } catch (e) { setError(e.message); }
    finally { setSending(false); }
  };

  if (loading) return <Loading />;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.md }} keyboardShouldPersistTaps="handled">
        <ErrorMessage message={error} onRetry={load} />
        {thread ? (
          <View style={s.question}>
            <Text style={s.h1}>{thread.titulo}</Text>
            <Text style={s.muted}>{thread.autor}{thread.fecha ? ` · ${String(thread.fecha).slice(0, 10)}` : ''}</Text>
            <Text style={s.body}>{thread.contenido}</Text>
          </View>
        ) : null}
        <Text style={s.section}>{replies.length} respuesta(s)</Text>
        {replies.map((r, i) => (
          <View key={String(r.id ?? i)} style={s.reply}>
            <Text style={s.replyAuthor}>{r.autor}{r.fecha ? ` · ${String(r.fecha).slice(0, 10)}` : ''}</Text>
            <Text style={s.body}>{r.contenido}</Text>
          </View>
        ))}
        <FormField label="Tu respuesta" value={text} error={textError} multiline autoCapitalize="sentences" onChangeText={setText} style={{ marginTop: theme.spacing.md }} />
        <Button title="Responder" onPress={send} loading={sending} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md, marginBottom: theme.spacing.sm },
  title: { fontSize: 16, fontWeight: '800', color: theme.colors.ink },
  muted: { color: theme.colors.muted, marginTop: 2 },
  replies: { color: theme.colors.primary, marginTop: 6, fontWeight: '600' },
  h1: { fontSize: 20, fontWeight: '800', color: theme.colors.ink },
  question: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md },
  body: { color: theme.colors.ink, fontSize: 15, lineHeight: 22, marginTop: theme.spacing.sm },
  section: { fontWeight: '800', color: theme.colors.ink, fontSize: 16, marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm },
  reply: { backgroundColor: theme.colors.card, borderLeftWidth: 3, borderLeftColor: theme.colors.primary, borderRadius: theme.radius, padding: theme.spacing.md, marginBottom: theme.spacing.sm },
  replyAuthor: { color: theme.colors.muted, fontSize: 12 },
});
