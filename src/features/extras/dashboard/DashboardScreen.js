import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../../../core/components/Button';
import ErrorMessage from '../../../core/components/ErrorMessage';
import Loading from '../../../core/components/Loading';
import { theme } from '../../../core/theme';
import { api } from '../../../core/api';
import { ENDPOINTS } from '../../../core/endpoints';
import { money } from '../../invoices/invoiceModel';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Una sola llamada: GET /estadisticas (el API ya excluye las rechazadas de los totales).
async function fetchStats() {
  const { data } = await api.get(ENDPOINTS.stats);
  const r = data?.resumen ?? {};
  const porMes = data?.por_mes ?? [];
  const now = new Date();
  const months = [];
  for (let k = 5; k >= 0; k -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - k, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const m = porMes.find((x) => x.periodo === key);
    months.push({ key, label: MONTHS[d.getMonth()], total: Number(m?.total ?? 0) });
  }
  return {
    total: Number(r.total ?? 0),
    itbis: Number(r.itbis ?? 0),
    count: Number(r.facturas ?? 0),
    rejected: Number(data?.por_estado?.rechazado ?? 0),
    months,
  };
}

export default function DashboardScreen({ navigation }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (spinner) => {
    try {
      if (spinner) setLoading(true);
      setError(null);
      setStats(await fetchStats());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);
  useEffect(() => { load(true); }, [load]);

  if (loading) return <Loading text="Calculando resumen..." />;
  const max = Math.max(1, ...(stats?.months.map((m) => m.total) ?? [1]));

  return (
    <ScrollView
      contentContainerStyle={s.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(false); }} />}
    >
      <ErrorMessage message={error} onRetry={() => load(true)} />
      {stats ? (
        <>
          <View style={s.cards}>
            <Stat label="Total facturado" value={money(stats.total)} wide />
            <Stat label="ITBIS" value={money(stats.itbis)} />
            <Stat label="Facturas" value={String(stats.count)} sub={stats.rejected ? `${stats.rejected} rechazada(s)` : undefined} />
          </View>

          <Text style={s.section}>Facturado en los últimos 6 meses</Text>
          <View style={s.chart}>
            {stats.months.map((m) => (
              <View key={m.key} style={s.col}>
                <Text style={s.barValue}>{m.total ? Math.round(m.total).toLocaleString() : ''}</Text>
                <View style={[s.bar, { height: Math.max(3, (m.total / max) * 120) }]} />
                <Text style={s.barLabel}>{m.label}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      <Button title="Adjuntar foto a una factura" variant="outline" onPress={() => navigation.navigate('AttachPhoto')} />
    </ScrollView>
  );
}

function Stat({ label, value, sub, wide }) {
  return (
    <View style={[s.stat, wide && { width: '100%' }]}>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={s.statValue}>{value}</Text>
      {sub ? <Text style={s.statSub}>{sub}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  container: { padding: theme.spacing.md, backgroundColor: theme.colors.paper, flexGrow: 1 },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  stat: { flexGrow: 1, flexBasis: '45%', backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md },
  statLabel: { color: theme.colors.muted },
  statValue: { fontSize: 22, fontWeight: '800', color: theme.colors.ink, marginTop: 4 },
  statSub: { color: theme.colors.danger, marginTop: 2, fontSize: 12 },
  section: { fontWeight: '800', color: theme.colors.ink, fontSize: 16, marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md, height: 200, marginBottom: theme.spacing.md },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '55%', backgroundColor: theme.colors.primary, borderRadius: 4 },
  barValue: { fontSize: 9, color: theme.colors.muted, marginBottom: 2 },
  barLabel: { marginTop: 4, color: theme.colors.ink, fontSize: 12 },
});
