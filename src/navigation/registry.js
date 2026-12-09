import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../core/theme';
import InvoicesNavigator from '../features/invoices/InvoicesNavigator';

// =====================================================================
//  PUNTO DE ACOPLE PARA LAS PARTES B Y C
//  Cada quien reemplaza SOLO sus líneas (así no hay conflictos en Git).
// =====================================================================

const placeholder = (text) => function Placeholder() {
  return (
    <View style={s.box}>
      <Text style={s.text}>{text}</Text>
    </View>
  );
};

// PARTE B: Facturas (Módulos III y IV).
export const invoicesTab = {
  name: 'Facturas',
  icon: 'receipt-outline',
  component: InvoicesNavigator,
  hideHeader: true, // el navegador de facturas trae su propia cabecera
};

// PARTE C: reemplazar `component` (Dashboard V, Contenido y comunidad VII).
export const extraTabs = [
  { name: 'Dashboard', icon: 'stats-chart-outline', component: placeholder('Dashboard: lo implementa la Parte C') },
  { name: 'Comunidad', icon: 'chatbubbles-outline', component: placeholder('Noticias, videos y foro: Parte C') },
];

// PARTE C: componente de la foto de perfil (Módulo VI). Se muestra arriba en la pantalla Perfil.
export const ProfileHeaderExtra = () => null;

const s = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.paper, padding: theme.spacing.lg },
  text: { color: theme.colors.muted, textAlign: 'center' },
});
