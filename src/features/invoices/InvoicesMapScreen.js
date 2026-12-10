import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import ErrorMessage from '../../core/components/ErrorMessage';
import Loading from '../../core/components/Loading';
import { theme } from '../../core/theme';
import { money } from './invoiceModel';
import { invoicesService } from './invoicesService';

const MAX_MARKERS = 100; // una sola llamada con las facturas más recientes

// Mapa con Leaflet + OpenStreetMap dentro de un WebView: no necesita API key de Google Maps,
// así el mapa funciona igual en el APK instalado en cualquier teléfono.
function buildHtml(points) {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{height:100%;margin:0} .b{font:14px sans-serif} .b a{color:#0F766E;font-weight:700}</style>
</head><body><div id="map"></div><script>
var pts = ${JSON.stringify(points)};
var map = L.map('map').setView([18.4861, -69.9312], 11);
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png', {
  maxZoom: 19, attribution: '&copy; OpenStreetMap &copy; CARTO'
}).addTo(map);
var group = [];
pts.forEach(function (p) {
  var m = L.marker([p.lat, p.lng]).addTo(map);
  m.bindPopup('<div class="b"><b>' + p.title + '</b><br>' + p.sub + '<br><a href="#" onclick="window.ReactNativeWebView.postMessage(\\'' + p.id + '\\');return false;">Ver detalle</a></div>');
  group.push([p.lat, p.lng]);
});
if (group.length === 1) map.setView(group[0], 15);
else if (group.length > 1) map.fitBounds(group, { padding: [40, 40] });
</script></body></html>`;
}

const clean = (v) => String(v).replace(/[<>'"\\]/g, '');

// Un marcador por factura (usa la ubicación guardada al emitir). Al tocar "Ver detalle" se abre la factura.
export default function InvoicesMapScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const res = await invoicesService.listPage(1, MAX_MARKERS);
      setItems(res.items.filter((i) => i.lat != null && i.lng != null));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const html = useMemo(() => buildHtml(items.map((i) => ({
    id: clean(i.id),
    lat: i.lat,
    lng: i.lng,
    title: clean(i.numero ?? `Factura ${i.tipo ?? ''}`),
    sub: `${clean(i.clienteNombre || 'Sin cliente')} · ${money(i.total)}`,
  }))), [items]);

  if (loading) return <Loading text="Cargando mapa..." />;
  if (error) return <View style={{ padding: theme.spacing.md }}><ErrorMessage message={error} onRetry={load} /></View>;

  return (
    <View style={{ flex: 1 }}>
      <WebView
        style={{ flex: 1 }}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://factura.ia3x.com/' }}
        javaScriptEnabled
        onMessage={(e) => navigation.navigate('InvoiceDetail', { id: e.nativeEvent.data })}
      />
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
