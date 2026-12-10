import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import Button from '../../core/components/Button';
import ErrorMessage from '../../core/components/ErrorMessage';
import Loading from '../../core/components/Loading';
import { theme } from '../../core/theme';
import { estadoLabel, isPendingStatus, money, statusColor } from './invoiceModel';
import { invoicesService } from './invoicesService';

export default function InvoiceDetailScreen({ route }) {
  const { id } = route.params;
  const [inv, setInv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null); // 'pdf' | 'share' | 'wa' | 'status'

  const load = useCallback(async () => {
    try { setLoading(true); setError(null); setInv(await invoicesService.get(id)); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  // El PDF requiere autenticación; el API entrega un link público temporal (sin header).
  const withShare = async (kind, fn) => {
    try {
      setBusy(kind);
      const link = await invoicesService.share(id);
      if (!link.url) throw new Error('El API no devolvió el link del PDF para esta factura.');
      await fn(link);
    } catch (e) {
      Alert.alert('No se pudo completar', e.message);
    } finally { setBusy(null); }
  };

  const text = (url) => `Factura ${inv.numero ?? ''} por ${money(inv.total)}\n${url}`;
  const openPdf = async () => {
    try {
      setBusy('pdf');
      await invoicesService.openPdf(id, inv.numero);
    } catch (e) {
      Alert.alert('No se pudo abrir el PDF', e.message);
    } finally { setBusy(null); }
  };
  const share = () => withShare('share', ({ url }) => Share.share({ message: text(url) }));
  const whatsapp = () => withShare('wa', async ({ url, whatsappUrl }) => {
    const msg = encodeURIComponent(text(url));
    const target = whatsappUrl || `https://wa.me/?text=${msg}`;
    const app = `whatsapp://send?text=${msg}`;
    if (await Linking.canOpenURL(app)) await Linking.openURL(app);
    else await Linking.openURL(target);
  });

  const refreshStatus = async () => {
    try {
      setBusy('status');
      const n = await invoicesService.getStatus(id);
      setInv((p) => ({ ...p, estado: n.estado || p.estado, mensaje: n.mensaje || p.mensaje }));
    } catch (e) { Alert.alert('No se pudo consultar', e.message); }
    finally { setBusy(null); }
  };

  if (loading) return <Loading />;
  if (error) return <View style={{ padding: theme.spacing.md }}><ErrorMessage message={error} onRetry={load} /></View>;

  return (
    <ScrollView contentContainerStyle={s.container}>
      <Text style={s.title}>{inv.numero ?? `Factura ${inv.tipo ?? ''}`}</Text>
      <Text style={s.muted}>{inv.clienteNombre || 'Sin cliente'}{inv.fecha ? ` · ${String(inv.fecha).slice(0, 10)}` : ''}</Text>
      <View style={[s.badge, { backgroundColor: statusColor(inv.estado) }]}>
        <Text style={s.badgeTxt}>{estadoLabel(inv.estado)}</Text>
      </View>
      {inv.mensaje ? <Text style={s.msg}>{inv.mensaje}</Text> : null}
      {isPendingStatus(inv.estado) ? (
        <Button title="Actualizar estado" variant="outline" onPress={refreshStatus} loading={busy === 'status'} />
      ) : null}

      <Text style={s.section}>Productos</Text>
      {inv.items.length === 0 ? <Text style={s.muted}>Sin detalle de productos.</Text> : null}
      {inv.items.map((it, i) => (
        <View key={i} style={s.item}>
          <View style={{ flex: 1 }}>
            <Text style={s.value}>{it.nombre}</Text>
            <Text style={s.muted}>{it.cantidad} × {money(it.precio)}</Text>
          </View>
          <Text style={s.value}>{money(it.cantidad * it.precio)}</Text>
        </View>
      ))}

      <View style={s.totals}>
        <Row label="Subtotal" value={money(inv.subtotal)} />
        <Row label="ITBIS" value={money(inv.itbis)} />
        <Row label="Total" value={money(inv.total)} bold />
      </View>

      <Button title="Abrir PDF" onPress={openPdf} loading={busy === 'pdf'} />
      <Button title="Compartir" variant="outline" onPress={share} loading={busy === 'share'} />
      <Button title="Enviar por WhatsApp" variant="outline" onPress={whatsapp} loading={busy === 'wa'} />
    </ScrollView>
  );
}

function Row({ label, value, bold }) {
  const st = [s.value, bold && { fontSize: 18, fontWeight: '800' }];
  return <View style={s.row}><Text style={st}>{label}</Text><Text style={st}>{value}</Text></View>;
}

const s = StyleSheet.create({
  container: { padding: theme.spacing.md, backgroundColor: theme.colors.paper },
  title: { fontSize: 24, fontWeight: '800', color: theme.colors.ink },
  muted: { color: theme.colors.muted, marginTop: 2 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, marginVertical: theme.spacing.sm },
  badgeTxt: { color: '#fff', fontWeight: '700' },
  msg: { color: theme.colors.ink, marginBottom: theme.spacing.sm },
  section: { fontWeight: '800', color: theme.colors.ink, fontSize: 16, marginTop: theme.spacing.md, marginBottom: theme.spacing.sm },
  item: { flexDirection: 'row', backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md, marginBottom: theme.spacing.sm },
  value: { color: theme.colors.ink, fontSize: 15 },
  totals: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md, marginVertical: theme.spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
});
