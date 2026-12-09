import React, { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../../core/AuthContext';
import { theme } from '../../../core/theme';
import { choosePhoto } from '../imagePicker';

// Se muestra arriba en la pantalla Perfil (registry.js -> ProfileHeaderExtra).
// La foto se guarda en el teléfono (data URI) por usuario.
export default function ProfilePhoto() {
  const { user } = useAuth();
  const key = `profile_photo_${user?.id ?? user?.email ?? 'user'}`;
  const [uri, setUri] = useState(null);

  useEffect(() => { AsyncStorage.getItem(key).then((v) => v && setUri(v)); }, [key]);

  const change = async () => {
    try {
      const asset = await choosePhoto({ allowsEditing: true, aspect: [1, 1], quality: 0.4, base64: true });
      if (!asset) return;
      const data = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      await AsyncStorage.setItem(key, data);
      setUri(data);
    } catch (e) {
      Alert.alert('No se pudo cambiar la foto', e.message);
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
      <TouchableOpacity onPress={change}><Text style={s.link}>{uri ? 'Cambiar foto' : 'Agregar foto'}</Text></TouchableOpacity>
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
