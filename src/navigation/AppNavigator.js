import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../core/AuthContext';
import Loading from '../core/components/Loading';
import { theme } from '../core/theme';
import LoginScreen from '../features/auth/LoginScreen';
import RegisterScreen from '../features/auth/RegisterScreen';
import ForgotPasswordScreen from '../features/auth/ForgotPasswordScreen';
import ChangePasswordScreen from '../features/auth/ChangePasswordScreen';
import ProfileScreen from '../features/auth/ProfileScreen';
import CatalogNavigator from './CatalogNavigator';
import { extraTabs, invoicesTab } from './registry';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tabs = [
  invoicesTab,
  { name: 'Catalogo', title: 'Catálogo', icon: 'people-outline', component: CatalogNavigator, hideHeader: true },
  ...extraTabs,
  { name: 'Perfil', icon: 'person-circle-outline', component: ProfileScreen },
];

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const t = tabs.find((x) => x.name === route.name);
        return {
          headerShown: !t?.hideHeader,
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.muted,
          tabBarIcon: ({ color, size }) => <Ionicons name={t?.icon} size={size} color={color} />,
          title: t?.title ?? route.name,
        };
      }}
    >
      {tabs.map((t) => (
        <Tab.Screen key={t.name} name={t.name} component={t.component} />
      ))}
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { loading, token, mustChange } = useAuth();
  if (loading) return <Loading text="Cargando sesión..." />;

  // Sin sesión: login / registro / recuperar clave.
  if (!token) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Forgot" component={ForgotPasswordScreen} />
      </Stack.Navigator>
    );
  }

  // Con clave temporal: solo se puede cambiar la clave.
  if (mustChange) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator>
      <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} options={{ title: 'Cambiar clave' }} />
    </Stack.Navigator>
  );
}
