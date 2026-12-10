import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '../../core/components/Button';
import { useAuth } from '../../core/AuthContext';
import { logout } from './authService';
import { ProfileHeaderExtra } from '../../navigation/registry';
import { theme } from '../../core/theme';

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();
  return (
    <View style={s.container}>
      {/* Parte C: la foto de perfil se inserta aquí (ver navigation/registry.js) */}
      <ProfileHeaderExtra />
      <Text style={s.name}>{[user?.nombre, user?.apellido].filter(Boolean).join(' ') || 'Mi cuenta'}</Text>
      <Text style={s.email}>{user?.correo ?? user?.email ?? ''}</Text>
      <View style={{ marginTop: theme.spacing.lg }}>
        <Button title="Cambiar clave" variant="outline" onPress={() => navigation.navigate('ChangePassword')} />
        <Button title="Cerrar sesión" variant="danger" onPress={async () => { await logout(); await signOut(); }} />
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing.lg, backgroundColor: theme.colors.paper },
  name: { fontSize: 22, fontWeight: '800', color: theme.colors.ink },
  email: { color: theme.colors.muted, marginTop: 2 },
});
