import React, { useState } from 'react';
import { Alert, FlatList, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Button from '../../../core/components/Button';
import ErrorMessage from '../../../core/components/ErrorMessage';
import Loading from '../../../core/components/Loading';
import { api } from '../../../core/api';
import { theme } from '../../../core/theme';
import { money } from '../../invoices/invoiceModel';
import { invoicesService } from '../../invoices/invoicesService';
import { ENDPOINTS } from '../../../core/endpoints';
import { choosePhoto } from '../imagePicker';

// Módulo VI: adjuntar foto (o firma fotografiada) a una factura.
// Se puede abrir con { invoiceId } para llegar con la factura ya elegida.
export default function AttachPhotoScreen({ route, navigation }) {
  const [invoice, setInvoice] = useState(route.params?.invoiceId ? { id: route.params.invoiceId } : null);
  const [photo, setPhoto] = useState(null);
  const [picking, setPicking] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const takePhoto = async () => {
    try { const a = await choosePhoto({ quality: 0.5 }); if (a) setPhoto(a); }
    catch (e) { setError(e.message); }
  };

  const upload = async () => {
    if (!invoice) return setError('Elige una factura.');
    if (!photo) return setError('Toma o elige una foto.');
    try {
      setUploading(true); setError(null);
      const form = new FormData();
      form.append('archivo', { uri: photo.uri, name: photo.fileName || `adjunto-${Date.now()}.jpg`, type: photo.mimeType || 'image/jpeg' });
      form.append('categoria', 'foto');
      await api.post(ENDPOINTS.invoiceAttachments(invoice.id), form, { headers: { 'Content-Type': 'multipart/form-data' } });
      Alert.alert('Foto adjuntada', 'La foto se guardó en la factura.');
      setPhoto(null);
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    } finally { setUploading(false); }
  };

  return (
    <ScrollView contentContainerStyle={s.container}>
      <Text style={s.label}>Factura</Text>
      <TouchableOpacity style={s.box} onPress={() => setPicking(true)}>
        <Text style={invoice ? s.value : s.placeholder}>
          {invoice ? (invoice.numero ?? `Factura #${invoice.id}`) : 'Elegir factura'}
        </Text>
        {invoice?.total ? <Text style={s.muted}>{invoice.clienteNombre || 'Sin cliente'} · {money(invoice.total)}</Text> : null}
      </TouchableOpacity>

      <Text style={s.label}>Foto</Text>
      {photo ? <Image source={{ uri: photo.uri }} style={s.preview} /> : <View style={[s.preview, s.empty]}><Text style={s.muted}>Sin foto</Text></View>}
      <Button title={photo ? 'Cambiar foto' : 'Tomar o elegir foto'} variant="outline" onPress={takePhoto} />

      <ErrorMessage message={error} />
      <Button title="Adjuntar a la factura" onPress={upload} loading={uploading} />
      <InvoicePicker visible={picking} onClose={() => setPicking(false)} onSelect={setInvoice} />
    </ScrollView>
  );
}

function InvoicePicker({ visible, onClose, onSelect }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    if (!visible || items) return;
    invoicesService.listPage(1, 30).then((r) => setItems(r.items)).catch((e) => setError(e.message));
  }, [visible, items]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={s.modal}>
        <Text style={s.modalTitle}>Elegir factura</Text>
        <ErrorMessage message={error} />
        {!items && !error ? <Loading /> : (
          <FlatList
            data={items || []}
            keyExtractor={(it, i) => String(it.id ?? i)}
            ListEmptyComponent={<Text style={s.muted}>No hay facturas todavía.</Text>}
            renderItem={({ item }) => (
              <TouchableOpacity style={s.row} onPress={() => { onSelect(item); onClose(); }}>
                <Text style={s.value}>{item.numero ?? `Factura #${item.id}`}</Text>
                <Text style={s.muted}>{item.clienteNombre || 'Sin cliente'} · {money(item.total)}</Text>
              </TouchableOpacity>
            )}
          />
        )}
        <Button title="Cerrar" variant="outline" onPress={onClose} />
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  container: { padding: theme.spacing.md, backgroundColor: theme.colors.paper, flexGrow: 1 },
  label: { fontWeight: '800', color: theme.colors.ink, fontSize: 16, marginTop: theme.spacing.md, marginBottom: theme.spacing.sm },
  box: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md },
  value: { color: theme.colors.ink, fontSize: 15, fontWeight: '600' },
  placeholder: { color: theme.colors.muted, fontSize: 15 },
  muted: { color: theme.colors.muted, marginTop: 2 },
  preview: { width: '100%', height: 240, borderRadius: theme.radius, marginBottom: theme.spacing.sm, backgroundColor: theme.colors.border },
  empty: { alignItems: 'center', justifyContent: 'center' },
  modal: { flex: 1, padding: theme.spacing.md, paddingTop: 56, backgroundColor: theme.colors.paper },
  modalTitle: { fontSize: 20, fontWeight: '800', color: theme.colors.ink, marginBottom: theme.spacing.md },
  row: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, padding: theme.spacing.md, marginBottom: theme.spacing.sm },
});
