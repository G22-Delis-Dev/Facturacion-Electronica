import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../../core/components/Button';
import ErrorMessage from '../../core/components/ErrorMessage';
import { theme } from '../../core/theme';
import { estadoLabel, isPendingStatus, money, statusColor } from './invoiceModel';
import { invoicesService } from './invoicesService';

const POLL_MS = 4000;   // espacio entre consultas
const MAX_POLLS = 15;   // ~1 minuto; luego queda el botón manual

// Muestra la respuesta de la DGII y consulta el estado hasta que sea final.
export default function InvoiceStatusScreen({ navigation, route }) {
  const [inv, setInv] = useState(route.params.invoice);
  const [checking, setChecking] = useState(false);
  const [polls, setPolls] = useState(0);
  const [error, setError] = useState(null);
  const alive = useRef(true);
  const timer = useRef(null);
  const id = route.params.invoice.id;
  const pending = isPendingStatus(inv.estado);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; clearTimeout(timer.current); };
  }, []);

  const check = useCallback(async () => {
    if (!id) return setError('La respuesta no trae el id de la factura; revisa "Mis facturas".');
    try {
      setChecking(true); setError(null);
      const n = await invoicesService.getStatus(id);
      if (!alive.current) return;
      setInv((p) => ({ ...p, estado: n.estado || p.estado, mensaje: n.mensaje || p.mensaje, numero: n.numero || p.numero }));
    } catch (e) {
      if (alive.current) setError(e.message);
    } finally {
      if (alive.current) setChecking(false);
    }
  }, [id]);

  useEffect(() => {
    if (!pending || polls >= MAX_POLLS || !id) return undefined;
    timer.current = setTimeout(async () => { await check(); if (alive.current) setPolls((p) => p + 1); }, POLL_MS);
    return () => clearTimeout(timer.current);
  }, [pending, polls, check, id]);

  return (
    <ScrollView contentContainerStyle={s.container}>
      <Text style={s.title}>{pending ? 'Factura enviada' : 'Respuesta de la DGII'}</Text>
      {inv.numero ? <Text style={s.muted}>e-NCF {inv.numero}</Text> : null}
      <View style={[s.badge, { backgroundColor: statusColor(inv.estado) }]}>
        <Text style={s.badgeTxt}>{estadoLabel(inv.estado)}</Text>
      </View>
      {inv.mensaje ? <Text style={s.msg}>{inv.mensaje}</Text> : null}
      <Text style={s.total}>{money(inv.total)}</Text>

      {pending && polls < MAX_POLLS ? (
        <Text style={s.muted}>Consultando el estado... ({polls}/{MAX_POLLS})</Text>
      ) : null}
      {pending && polls >= MAX_POLLS ? (
        <Text style={s.muted}>La DGII aún no da un estado final. Puedes consultar de nuevo o revisarlo más tarde en Mis facturas.</Text>
      ) : null}
      <ErrorMessage message={error} />

      {pending ? <Button title="Consultar de nuevo" variant="outline" onPress={check} loading={checking} /> : null}
      {id ? <Button title="Ver detalle" onPress={() => navigation.replace('InvoiceDetail', { id })} /> : null}
      <Button title="Nueva factura" variant="outline" onPress={() => navigation.replace('NewInvoice')} />
      <Button title="Ir a Mis facturas" variant="outline" onPress={() => navigation.popToTop()} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { padding: theme.spacing.lg, backgroundColor: theme.colors.paper, flexGrow: 1 },
  title: { fontSize: 24, fontWeight: '800', color: theme.colors.ink },
  muted: { color: theme.colors.muted, marginVertical: theme.spacing.sm },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginVertical: theme.spacing.md },
  badgeTxt: { color: '#fff', fontWeight: '700' },
  msg: { color: theme.colors.ink, fontSize: 15, marginBottom: theme.spacing.sm },
  total: { fontSize: 28, fontWeight: '800', color: theme.colors.ink, marginVertical: theme.spacing.md },
});
