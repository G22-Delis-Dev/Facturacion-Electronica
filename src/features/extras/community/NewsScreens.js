import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ErrorMessage from '../../../core/components/ErrorMessage';
import RemoteList from '../RemoteList';
import { newsService } from '../contentService';
import { theme } from '../../../core/theme';

export function NewsList({ navigation }) {
  return (
    <RemoteList
      fetcher={newsService.list}
      emptyText="No hay noticias por ahora."
      renderItem={({ item }) => (
        <TouchableOpacity style={s.card} onPress={() => navigation.navigate('NewsDetail', { item })}>
          {item.imagen ? <Image source={{ uri: item.imagen }} style={s.img} /> : null}
          <View style={{ padding: theme.spacing.md }}>
            <Text style={s.title}>{item.titulo}</Text>
            {item.resumen ? <Text style={s.muted} numberOfLines={3}>{item.resumen}</Text> : null}
            {item.fecha ? <Text style={s.date}>{String(item.fecha).slice(0, 10)}</Text> : null}
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

export function NewsDetailScreen({ route }) {
  const [item, setItem] = useState(route.params.item);
  const [error, setError] = useState(null);

  // Si la lista no trajo el contenido completo, se pide el detalle.
  useEffect(() => {
    if (item.contenido || !item.id) return;
    newsService.get(item.id).then((n) => setItem((p) => ({ ...p, ...n }))).catch((e) => setError(e.message));
  }, [item.contenido, item.id]);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: theme.spacing.xl }}>
      {item.imagen ? <Image source={{ uri: item.imagen }} style={s.hero} /> : null}
      <View style={{ padding: theme.spacing.md }}>
        <Text style={s.h1}>{item.titulo}</Text>
        {item.fecha ? <Text style={s.date}>{String(item.fecha).slice(0, 10)}</Text> : null}
        <ErrorMessage message={error} />
        <Text style={s.body}>{item.contenido || item.resumen}</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, marginBottom: theme.spacing.md, overflow: 'hidden' },
  img: { width: '100%', height: 150, backgroundColor: theme.colors.border },
  hero: { width: '100%', height: 220, backgroundColor: theme.colors.border },
  title: { fontSize: 17, fontWeight: '800', color: theme.colors.ink },
  h1: { fontSize: 24, fontWeight: '800', color: theme.colors.ink },
  muted: { color: theme.colors.muted, marginTop: 4 },
  date: { color: theme.colors.accent, marginTop: 6, fontSize: 12 },
  body: { color: theme.colors.ink, fontSize: 16, lineHeight: 24, marginTop: theme.spacing.md },
});
