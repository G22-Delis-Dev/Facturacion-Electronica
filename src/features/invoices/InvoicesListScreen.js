import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Button from '../../core/components/Button';
import ErrorMessage from '../../core/components/ErrorMessage';
import Loading from '../../core/components/Loading';
import { theme } from '../../core/theme';
import { estadoLabel, money, statusColor } from './invoiceModel';
import { invoicesService } from './invoicesService';

const PAGE_SIZE = 20;

export default function InvoicesListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const firstFocus = useRef(true);
  const busy = useRef(false);

  const loadFirst = useCallback(async (spinner) => {
    try {
      if (spinner) setLoading(true);
      setError(null);
      const res = await invoicesService.listPage(1, PAGE_SIZE);
      setItems(res.items); setPage(1); setHasMore(res.hasMore);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, []);

  const loadMore = async () => {
    if (!hasMore || busy.current || loadingMore) return;
    busy.current = true;
    try {
      setLoadingMore(true);
      const res = await invoicesService.listPage(page + 1, PAGE_SIZE);
      setItems((prev) => [...prev, ...res.items]); setPage(page + 1); setHasMore(res.hasMore);
    } catch (e) {
      setError(e.message);
    } finally {
      busy.current = false; setLoadingMore(false);
    }
  };

  useEffect(() => { loadFirst(true); }, [loadFirst]);
  // Al volver de emitir o ver el detalle, refrescar (se omite la primera vez).
  useFocusEffect(useCallback(() => {
    if (firstFocus.current) { firstFocus.current = false; return; }
    loadFirst(false);
  }, [loadFirst]));

  return (
    <View style={s.container}>
      <View style={s.actions}>
        <Button style={{ flex: 1 }} title="Nueva factura" onPress={() => navigation.navigate('NewInvoice')} />
        <Button style={{ flex: 1 }} title="Ver mapa" variant="outline" onPress={() => navigation.navigate('InvoicesMap')} />
      </View>
      {loading ? <Loading /> : (
        <FlatList
          data={items}
          keyExtractor={(it, i) => String(it.id ?? i)}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadFirst(false); }} />}
          ListHeaderComponent={<ErrorMessage message={error} onRetry={() => loadFirst(true)} />}
          ListEmptyComponent={!error ? <Text style={s.empty}>Todavía no has emitido facturas.</Text> : null}
          ListFooterComponent={loadingMore ? <ActivityIndicator style={{ margin: theme.spacing.md }} color={theme.colors.primary} /> : null}
          renderItem={({ item }) => (
            <TouchableOpacity style={s.card} onPress={() => navigation.navigate('InvoiceDetail', { id: item.id })}>
              <View style={{ flex: 1 }}>
                <Text style={s.num}>{item.numero ?? `Factura ${item.tipo ?? ''}`.trim()}</Text>
                <Text style={s.muted}>{item.clienteNombre || 'Sin cliente'}</Text>
                {item.fecha ? <Text style={s.muted}>{String(item.fecha).slice(0, 10)}</Text> : null}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={s.total}>{money(item.total)}</Text>
                <View style={[s.badge, { backgroundColor: statusColor(item.estado) }]}>
                  <Text style={s.badgeTxt}>{estadoLabel(item.estado)}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing.md, backgroundColor: theme.colors.paper },
  actions: { flexDirection: 'row', gap: theme.spacing.sm },
  card: { flexDirection: 'row', backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md, marginTop: theme.spacing.sm },
  num: { fontSize: 16, fontWeight: '800', color: theme.colors.ink },
  muted: { color: theme.colors.muted, marginTop: 2 },
  total: { fontWeight: '800', color: theme.colors.ink, fontSize: 16 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, marginTop: 6 },
  badgeTxt: { color: '#fff', fontSize: 12, fontWeight: '700' },
  empty: { textAlign: 'center', color: theme.colors.muted, marginTop: theme.spacing.xl },
});
