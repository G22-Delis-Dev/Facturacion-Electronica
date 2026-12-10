import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../core/components/Button';
import ErrorMessage from '../../core/components/ErrorMessage';
import { getId } from '../../core/api';
import { theme } from '../../core/theme';
import ClientPicker from '../clients/ClientPicker';
import ProductPicker from '../products/ProductPicker';
import { calcTotals, money } from './invoiceModel';
import { invoicesService } from './invoicesService';
import { useDeviceLocation } from './useDeviceLocation';

const TYPES = [
  { value: '31', title: '31', sub: 'Crédito fiscal' },
  { value: '32', title: '32', sub: 'Consumo' },
];

export default function NewInvoiceScreen({ navigation }) {
  const [tipo, setTipo] = useState('31');
  const [client, setClient] = useState(null);
  const [lines, setLines] = useState([]);
  const [pickClient, setPickClient] = useState(false);
  const [pickProduct, setPickProduct] = useState(false);
  const [emitting, setEmitting] = useState(false);
  const [error, setError] = useState(null);
  const lock = useRef(false);
  const uid = useRef(`app-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`); // evita duplicados si se reenvía
  const loc = useDeviceLocation();
  const [calc, setCalc] = useState(null);      // respuesta de POST /facturas/calcular
  const [calculating, setCalculating] = useState(false);
  const local = calcTotals(lines);
  const totals = calc ? { subtotal: calc.subtotal, itbis: calc.total_itbis, total: calc.total } : local;

  // Totales oficiales del API antes de emitir. Espera 600 ms tras el último cambio para no llamar por cada toque.
  useEffect(() => {
    if (!lines.length) { setCalc(null); return undefined; }
    let alive = true;
    const t = setTimeout(async () => {
      try {
        setCalculating(true);
        const r = await invoicesService.calculate({
          tipo_ecf: tipo,
          ...(client ? { cliente_id: getId(client) } : {}),
          items: lines.map((l) => ({ producto_id: l.id, cantidad: l.cantidad })),
        });
        if (alive) setCalc(r);
      } catch (e) {
        if (alive) setCalc(null); // se muestran los totales calculados en el teléfono
      } finally {
        if (alive) setCalculating(false);
      }
    }, 600);
    return () => { alive = false; clearTimeout(t); };
  }, [lines, tipo, client]);

  const addProduct = (p) => {
    const id = getId(p);
    setLines((ls) => {
      const found = ls.find((l) => l.id === id);
      if (found) return ls.map((l) => (l.id === id ? { ...l, cantidad: l.cantidad + 1 } : l));
      return [...ls, { id, nombre: p.nombre, precio: Number(p.precio) || 0, tasa: p.tasa_itbis ?? 18, cantidad: 1 }];
    });
  };
  const changeQty = (id, delta) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, cantidad: Math.max(1, l.cantidad + delta) } : l)));
  const removeLine = (id) => setLines((ls) => ls.filter((l) => l.id !== id));

  const validationMessage = () => {
    if (!client) return 'Elige un cliente.';
    if (tipo === '31' && !client.rnc) return 'La factura 31 (crédito fiscal) requiere un cliente con RNC.';
    if (!lines.length) return 'Agrega al menos un producto.';
    if (lines.some((l) => !(l.precio > 0))) return 'Hay productos sin precio válido.';
    if (loc.status !== 'ok') return 'Aún no tenemos tu ubicación GPS.';
    return null;
  };

  const doEmit = async () => {
    if (lock.current) return; // evita doble toque = doble factura
    lock.current = true;
    setEmitting(true);
    setError(null);
    try {
      const body = {
        tipo_ecf: tipo,
        cliente_id: getId(client),
        items: lines.map((l) => ({ producto_id: l.id, cantidad: l.cantidad })),
        latitud: loc.coords.latitud,
        longitud: loc.coords.longitud,
        uid: uid.current,
      };
      const invoice = await invoicesService.emit(body);
      navigation.replace('InvoiceStatus', { invoice });
    } catch (e) {
      setError(`${e.message}\nSi fue un error de conexión, revisa "Mis facturas" antes de volver a emitir para no duplicar.`);
    } finally {
      lock.current = false;
      setEmitting(false);
    }
  };

  const confirmEmit = () => {
    const msg = validationMessage();
    if (msg) return setError(msg);
    Alert.alert(
      'Emitir factura',
      `Se emitirá una factura ${tipo} real en TesteCF por ${money(totals.total)}.\n¿Continuar?`,
      [{ text: 'Cancelar', style: 'cancel' }, { text: 'Emitir', onPress: doEmit }]
    );
  };

  return (
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      <Text style={s.section}>Tipo de factura</Text>
      <View style={s.row}>
        {TYPES.map((t) => (
          <TouchableOpacity key={t.value} style={[s.type, tipo === t.value && s.typeOn]} onPress={() => setTipo(t.value)}>
            <Text style={[s.typeTitle, tipo === t.value && { color: '#fff' }]}>{t.title}</Text>
            <Text style={[s.typeSub, tipo === t.value && { color: '#fff' }]}>{t.sub}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={s.section}>Cliente</Text>
      <TouchableOpacity style={s.box} onPress={() => setPickClient(true)}>
        <Text style={client ? s.value : s.placeholder}>{client ? client.nombre : 'Elegir cliente'}</Text>
        {client?.rnc ? <Text style={s.muted}>RNC {client.rnc}</Text> : null}
      </TouchableOpacity>

      <Text style={s.section}>Productos</Text>
      {lines.map((l) => (
        <View key={l.id} style={s.line}>
          <View style={{ flex: 1 }}>
            <Text style={s.value}>{l.nombre}</Text>
            <Text style={s.muted}>{money(l.precio)} c/u · {money(l.precio * l.cantidad)}</Text>
          </View>
          <TouchableOpacity style={s.qtyBtn} onPress={() => changeQty(l.id, -1)}><Text style={s.qtyTxt}>−</Text></TouchableOpacity>
          <Text style={s.qty}>{l.cantidad}</Text>
          <TouchableOpacity style={s.qtyBtn} onPress={() => changeQty(l.id, 1)}><Text style={s.qtyTxt}>+</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => removeLine(l.id)}><Text style={s.remove}>Quitar</Text></TouchableOpacity>
        </View>
      ))}
      <Button title="Agregar producto" variant="outline" onPress={() => setPickProduct(true)} />

      <View style={s.totals}>
        <TotalRow label="Subtotal" value={money(totals.subtotal)} />
        <TotalRow label="ITBIS" value={money(totals.itbis)} />
        <TotalRow label="Total" value={money(totals.total)} bold />
        <Text style={s.muted}>
          {calculating ? 'Calculando con el API...' : calc ? 'Totales calculados por el API (/facturas/calcular).' : lines.length ? 'Totales estimados en el teléfono.' : ''}
        </Text>
        {(calc?.avisos ?? []).map((a, i) => <Text key={i} style={s.warn}>• {a}</Text>)}
      </View>

      <Text style={s.section}>Ubicación</Text>
      <View style={s.box}>
        {loc.status === 'loading' && <Text style={s.muted}>Obteniendo ubicación GPS...</Text>}
        {loc.status === 'ok' && (
          <Text style={s.value}>Lat {loc.coords.latitud.toFixed(5)}, Lng {loc.coords.longitud.toFixed(5)}</Text>
        )}
        {loc.status === 'error' && <ErrorMessage message={loc.error} onRetry={loc.request} />}
        {loc.status === 'ok' && (
          <TouchableOpacity onPress={loc.request}><Text style={s.link}>Actualizar ubicación</Text></TouchableOpacity>
        )}
      </View>

      <ErrorMessage message={error} />
      <Button title="Emitir factura" onPress={confirmEmit} loading={emitting} disabled={loc.status === 'loading'} />

      <ClientPicker visible={pickClient} onClose={() => setPickClient(false)} onSelect={setClient} />
      <ProductPicker visible={pickProduct} onClose={() => setPickProduct(false)} onSelect={addProduct} />
    </ScrollView>
  );
}

function TotalRow({ label, value, bold }) {
  return (
    <View style={s.totalRow}>
      <Text style={[s.value, bold && { fontSize: 18, fontWeight: '800' }]}>{label}</Text>
      <Text style={[s.value, bold && { fontSize: 18, fontWeight: '800' }]}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { padding: theme.spacing.md, backgroundColor: theme.colors.paper },
  section: { fontWeight: '800', color: theme.colors.ink, fontSize: 16, marginTop: theme.spacing.md, marginBottom: theme.spacing.sm },
  row: { flexDirection: 'row', gap: theme.spacing.sm },
  type: { flex: 1, borderWidth: 1.5, borderColor: theme.colors.primary, borderRadius: theme.radius, padding: theme.spacing.md, alignItems: 'center' },
  typeOn: { backgroundColor: theme.colors.primary },
  typeTitle: { fontSize: 22, fontWeight: '800', color: theme.colors.primary },
  typeSub: { color: theme.colors.primary },
  box: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md },
  value: { color: theme.colors.ink, fontSize: 15 },
  placeholder: { color: theme.colors.muted, fontSize: 15 },
  muted: { color: theme.colors.muted, marginTop: 2 },
  link: { color: theme.colors.primary, fontWeight: '700', marginTop: theme.spacing.sm },
  line: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.sm, marginBottom: theme.spacing.sm },
  qtyBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: theme.colors.paper, borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center', justifyContent: 'center' },
  qtyTxt: { fontSize: 18, fontWeight: '700', color: theme.colors.ink },
  qty: { minWidth: 28, textAlign: 'center', fontWeight: '700', color: theme.colors.ink },
  remove: { color: theme.colors.danger, marginLeft: theme.spacing.sm, fontSize: 13 },
  totals: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md, marginTop: theme.spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  warn: { color: theme.colors.danger, marginTop: 4 },
});
