import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ClientsListScreen from '../features/clients/ClientsListScreen';
import ClientFormScreen from '../features/clients/ClientFormScreen';
import ProductsListScreen from '../features/products/ProductsListScreen';
import ProductFormScreen from '../features/products/ProductFormScreen';
import { theme } from '../core/theme';

const Stack = createNativeStackNavigator();

function CatalogHome({ navigation }) {
  const Item = ({ title, sub, to }) => (
    <TouchableOpacity style={s.card} onPress={() => navigation.navigate(to)}>
      <Text style={s.title}>{title}</Text>
      <Text style={s.sub}>{sub}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={s.container}>
      <Item title="Clientes" sub="Busca, crea y edita los clientes a quienes facturas." to="Clients" />
      <Item title="Productos" sub="Administra los productos y servicios que vendes." to="Products" />
    </View>
  );
}

export default function CatalogNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: theme.colors.ink, contentStyle: { backgroundColor: theme.colors.paper } }}>
      <Stack.Screen name="CatalogHome" component={CatalogHome} options={{ title: 'Catálogo' }} />
      <Stack.Screen name="Clients" component={ClientsListScreen} options={{ title: 'Clientes' }} />
      <Stack.Screen name="ClientForm" component={ClientFormScreen} />
      <Stack.Screen name="Products" component={ProductsListScreen} options={{ title: 'Productos' }} />
      <Stack.Screen name="ProductForm" component={ProductFormScreen} />
    </Stack.Navigator>
  );
}
const s = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing.md, backgroundColor: theme.colors.paper },
  card: { backgroundColor: theme.colors.card, padding: theme.spacing.lg, borderRadius: theme.radius, marginBottom: theme.spacing.md, borderWidth: 1, borderColor: theme.colors.border },
  title: { fontSize: 20, fontWeight: '800', color: theme.colors.ink },
  sub: { color: theme.colors.muted, marginTop: 4 },
});
