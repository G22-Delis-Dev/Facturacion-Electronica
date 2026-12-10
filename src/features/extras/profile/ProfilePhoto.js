import React, { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../../core/AuthContext';
import { api } from '../../../core/api';
import { ENDPOINTS } from '../../../core/endpoints';
import { theme } from '../../../core/theme';
import { choosePhoto } from '../imagePicker';

// Se muestra arriba en la pantalla Perfil (registry.js -> ProfileHeaderExtra).
// La foto se sube al API (POST /auth/me/foto, campo "foto") y se guarda también en el teléfono por usuario.
export default function ProfilePhoto() {
  const { user } = useAuth();
  const key = `profile_photo_${user?.id ?? user?.email ?? 'user'}`;
  const [uri, setUri] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(key).then((v) => setUri(v || user?.foto_url || null));
  }, [key, user?.foto_url]);

  const change = async () => {
    try {
      const asset = await choosePhoto({ allowsEditing: true, aspect: [1, 1], quality: 0.4, base64: true });
      if (!asset) return;
      const form = new FormData();
      form.append('foto', { uri: asset.uri, name: asset.fileName || `perfil-${Date.now()}.jpg`, type: asset.mimeType || 'image/jpeg' });
      setUploading(true);
      const { data: res } = await api.post(ENDPOINTS.profilePhoto, form, { headers: { 'Content-Type': 'multipart/form-data' } });
      const data = res?.foto_url || (asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri);
      await AsyncStorage.setItem(key, data);
      setUri(data);
    } catch (e) {
      Alert.alert('No se pudo cambiar la foto', e.message);
    } finally {
      setUploading(false);
    }
  };

  const initial = String(user?.nombre ?? user?.name ?? user?.email ?? '?').trim().charAt(0).toUpperCase();
  return (
    <View style={s.wrap}>
      <TouchableOpacity onPress={change} activeOpacity={0.8}>
        {uri ? <Image source={{ uri }} style={s.img} /> : (
          <View style={[s.img, s.placeholder]}><Text style={s.initial}>{initial}</Text></View>
        )}
      </TouchableOpacity>
      <TouchableOpacity onPress={change} disabled={uploading}>
        <Text style={s.link}>{uploading ? 'Subiendo foto...' : uri ? 'Cambiar foto' : 'Agregar foto'}</Text>
      </TouchableOpacity>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { alignItems: 'center', marginBottom: theme.spacing.lg },
  img: { width: 110, height: 110, borderRadius: 55 },
  placeholder: { backgroundColor: theme.colors.ink, alignItems: 'center', justifyContent: 'center' },
  initial: { color: '#fff', fontSize: 44, fontWeight: '800' },
  link: { color: theme.colors.primary, fontWeight: '700', marginTop: theme.spacing.sm },
});
