import React, { useEffect, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Loading from './Loading';
import ErrorMessage from './ErrorMessage';
import Button from './Button';
import { getId } from '../api';
import { theme } from '../theme';

// Selector en modal reutilizable. Lo usa la Parte B para elegir cliente / producto al facturar.
export default function EntityPicker({ visible, onClose, onSelect, service, titleKey, subtitleKey, title }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(async () => {
      try { setLoading(true); setError(null); setItems(await service.list(search)); }
      catch (e) { setError(e.message); }
      finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [visible, search, service]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={s.container}>
        <Text style={s.title}>{title}</Text>
        <TextInput style={s.search} value={search} onChangeText={setSearch} placeholder="Buscar" autoCapitalize="none" />
        <ErrorMessage message={error} />
        {loading ? <Loading /> : (
          <FlatList
            data={items}
            keyExtractor={(it, i) => String(getId(it) ?? i)}
            ListEmptyComponent={<Text style={s.empty}>Sin resultados.</Text>}
            renderItem={({ item }) => (
              <TouchableOpacity style={s.row} onPress={() => { onSelect(item); onClose(); }}>
                <Text style={s.name}>{item[titleKey]}</Text>
                {subtitleKey && item[subtitleKey] ? <Text style={s.sub}>{String(item[subtitleKey])}</Text> : null}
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
  container: { flex: 1, padding: theme.spacing.md, paddingTop: 56, backgroundColor: theme.colors.paper },
  title: { fontSize: 20, fontWeight: '700', color: theme.colors.ink, marginBottom: theme.spacing.md },
  search: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, marginBottom: theme.spacing.sm,
  },
  row: { backgroundColor: '#fff', padding: theme.spacing.md, borderRadius: theme.radius, marginTop: theme.spacing.sm, borderWidth: 1, borderColor: theme.colors.border },
  name: { fontSize: 16, fontWeight: '600', color: theme.colors.ink },
  sub: { color: theme.colors.muted, marginTop: 2 },
  empty: { textAlign: 'center', color: theme.colors.muted, marginTop: theme.spacing.xl },
});
