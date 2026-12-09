import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { theme } from '../../../core/theme';
import DashboardScreen from './DashboardScreen';
import AttachPhotoScreen from './AttachPhotoScreen';

const Stack = createNativeStackNavigator();

export default function DashboardNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: theme.colors.ink, contentStyle: { backgroundColor: theme.colors.paper } }}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Resumen' }} />
      <Stack.Screen name="AttachPhoto" component={AttachPhotoScreen} options={{ title: 'Adjuntar foto' }} />
    </Stack.Navigator>
  );
}
