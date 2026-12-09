import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export async function pickImage(source, opts = {}) {
  const base = { quality: 0.5, ...opts };
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) throw new Error('Necesitamos permiso para usar la cámara.');
    const r = await ImagePicker.launchCameraAsync(base);
    return r.canceled ? null : r.assets[0];
  }
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('Necesitamos permiso para acceder a tus fotos.');
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], ...base });
  return r.canceled ? null : r.assets[0];
}

// Pregunta "Cámara o Galería" y devuelve el asset elegido (o null si cancela).
export function choosePhoto(opts) {
  return new Promise((resolve, reject) => {
    Alert.alert('Foto', '¿De dónde quieres tomarla?', [
      { text: 'Cámara', onPress: () => pickImage('camera', opts).then(resolve, reject) },
      { text: 'Galería', onPress: () => pickImage('gallery', opts).then(resolve, reject) },
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(null) },
    ], { cancelable: true, onDismiss: () => resolve(null) });
  });
}
