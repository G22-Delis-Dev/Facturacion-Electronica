import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Loading from './Loading';
import ErrorMessage from './ErrorMessage';
import Button from './Button';
import { getId } from '../api';
import { theme } from '../theme';

export default function CrudList({ service, titleKey, subtitleKey, onAdd, onEdit, searchPlaceholder = 'Buscar', addLabel = 'Agregar', emptyText = 'Todavía no hay registros.' }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const searchRef = useRef('');
  const mounted = useRef(false);
  searchRef.current = search;

  const load = useCallback(async (q, showSpinner) => {
    try {
      if (showSpinner) setLoading(true);
      setError(null);
      setItems(await service.list(q));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [service]);

  // Búsqueda con retraso (evita una llamada por cada letra).
  useEffect(() => {
    const t = setTimeout(() => load(search, true), mounted.current ? 400 : 0);
    return () => clearTimeout(t);
  }, [search, load]);

  // Al volver desde el formulario, refrescar (se omite la primera vez).
  useFocusEffect(useCallback(() => {
    if (!mounted.current) { mounted.current = true; return; }
    load(searchRef.current, false);
  }, [load]));

  const confirmDelete = (item) =>
    Alert.alert('Eliminar', `¿Eliminar "${item[titleKey]}"? Esta acción no se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          try { await service.remove(getId(item)); load(searchRef.current, false); }
          catch (e) { Alert.alert('No se pudo eliminar', e.message); }
        },
      },
    ]);

  return (
    <View style={s.container}>
      <TextInput
        style={s.search} value={search} onChangeText={setSearch}
        placeholder={searchPlaceholder} placeholderTextColor={theme.colors.muted} autoCapitalize="none"
      />
      <Button title={addLabel} onPress={onAdd} />
      {loading ? <Loading /> : (
        <FlatList
          data={items}
          keyExtractor={(it, i) => String(getId(it) ?? i)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(search, false); }} />}
          ListHeaderComponent={<ErrorMessage message={error} onRetry={() => load(search, true)} />}
          ListEmptyComponent={!error ? <Text style={s.empty}>{emptyText}</Text> : null}
          renderItem={({ item }) => (
            <View style={s.row}>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => onEdit(item)}>
                <Text style={s.title}>{item[titleKey]}</Text>
                {subtitleKey && item[subtitleKey] ? <Text style={s.sub}>{String(item[subtitleKey])}</Text> : null}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => confirmDelete(item)}><Text style={s.del}>Eliminar</Text></TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing.md, backgroundColor: theme.colors.paper },
  search: {
    backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border,
    borderRadius: theme.radius, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, marginBottom: theme.spacing.sm,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.card, padding: theme.spacing.md,
    borderRadius: theme.radius, marginTop: theme.spacing.sm, borderWidth: 1, borderColor: theme.colors.border,
  },
  title: { fontSize: 16, fontWeight: '700', color: theme.colors.ink },
  sub: { color: theme.colors.muted, marginTop: 2 },
  del: { color: theme.colors.danger, fontWeight: '600', marginLeft: theme.spacing.md },
  empty: { textAlign: 'center', color: theme.colors.muted, marginTop: theme.spacing.xl },
});
