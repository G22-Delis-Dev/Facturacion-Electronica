import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import ErrorMessage from '../../core/components/ErrorMessage';
import Loading from '../../core/components/Loading';
import { theme } from '../../core/theme';
import { money } from './invoiceModel';
import { invoicesService } from './invoicesService';

const MAX_MARKERS = 100; // una sola llamada con las facturas más recientes

// Un marcador por factura (usa la ubicación guardada al emitir).
export default function InvoicesMapScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mapRef = useRef(null);

  const load = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const res = await invoicesService.listPage(1, MAX_MARKERS);
      setItems(res.items.filter((i) => i.lat != null && i.lng != null));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (items.length && mapRef.current) {
      const t = setTimeout(() => mapRef.current?.fitToCoordinates(
        items.map((i) => ({ latitude: i.lat, longitude: i.lng })),
        { edgePadding: { top: 80, right: 60, bottom: 80, left: 60 }, animated: true }
      ), 400);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [items]);

  if (loading) return <Loading text="Cargando mapa..." />;
  if (error) return <View style={{ padding: theme.spacing.md }}><ErrorMessage message={error} onRetry={load} /></View>;

  return (
    <View style={{ flex: 1 }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={{ latitude: 18.4861, longitude: -69.9312, latitudeDelta: 0.5, longitudeDelta: 0.5 }}
      >
        {items.map((i) => (
          <Marker
            key={String(i.id)}
            coordinate={{ latitude: i.lat, longitude: i.lng }}
            title={i.numero ?? `Factura ${i.tipo ?? ''}`}
            description={`${i.clienteNombre || 'Sin cliente'} · ${money(i.total)}`}
            onCalloutPress={() => navigation.navigate('InvoiceDetail', { id: i.id })}
          />
        ))}
      </MapView>
      {items.length === 0 ? (
        <View style={s.empty}><Text style={s.emptyTxt}>Ninguna factura tiene ubicación guardada todavía.</Text></View>
      ) : null}
    </View>
  );
}
const s = StyleSheet.create({
  empty: { position: 'absolute', top: 16, left: 16, right: 16, backgroundColor: theme.colors.card, padding: theme.spacing.md, borderRadius: theme.radius, borderWidth: 1, borderColor: theme.colors.border },
  emptyTxt: { color: theme.colors.ink, textAlign: 'center' },
});
