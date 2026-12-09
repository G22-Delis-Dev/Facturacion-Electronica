import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { theme } from '../../core/theme';
import InvoicesListScreen from './InvoicesListScreen';
import NewInvoiceScreen from './NewInvoiceScreen';
import InvoiceStatusScreen from './InvoiceStatusScreen';
import InvoiceDetailScreen from './InvoiceDetailScreen';
import InvoicesMapScreen from './InvoicesMapScreen';

const Stack = createNativeStackNavigator();

export default function InvoicesNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: theme.colors.ink, contentStyle: { backgroundColor: theme.colors.paper } }}>
      <Stack.Screen name="InvoicesList" component={InvoicesListScreen} options={{ title: 'Mis facturas' }} />
      <Stack.Screen name="NewInvoice" component={NewInvoiceScreen} options={{ title: 'Nueva factura' }} />
      <Stack.Screen name="InvoiceStatus" component={InvoiceStatusScreen} options={{ title: 'Estado de la factura', headerBackVisible: false }} />
      <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} options={{ title: 'Detalle' }} />
      <Stack.Screen name="InvoicesMap" component={InvoicesMapScreen} options={{ title: 'Mapa de facturas' }} />
    </Stack.Navigator>
  );
}
