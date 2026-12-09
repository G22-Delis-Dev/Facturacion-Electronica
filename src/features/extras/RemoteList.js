import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import ErrorMessage from '../../core/components/ErrorMessage';
import Loading from '../../core/components/Loading';
import { theme } from '../../core/theme';

// Lista con carga, error, vacío y pull-to-refresh. `fetcher` debe ser una función estable (de un servicio).
export default function RemoteList({ fetcher, renderItem, emptyText = 'No hay contenido todavía.', reloadOnFocus, header }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const first = useRef(true);

  const load = useCallback(async (spinner) => {
    try {
      if (spinner) setLoading(true);
      setError(null);
      setItems(await fetcher());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, [fetcher]);

  useEffect(() => { load(true); }, [load]);
  useFocusEffect(useCallback(() => {
    if (first.current) { first.current = false; return; }
    if (reloadOnFocus) load(false);
  }, [load, reloadOnFocus]));

  if (loading) return <Loading />;
  return (
    <FlatList
      data={items}
      keyExtractor={(it, i) => String(it.id ?? i)}
      contentContainerStyle={{ padding: theme.spacing.md }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(false); }} />}
      ListHeaderComponent={<>{header}<ErrorMessage message={error} onRetry={() => load(true)} /></>}
      ListEmptyComponent={!error ? <Text style={s.empty}>{emptyText}</Text> : null}
      renderItem={renderItem}
    />
  );
}
const s = StyleSheet.create({ empty: { textAlign: 'center', color: theme.colors.muted, marginTop: theme.spacing.xl } });
