import InvoicesNavigator from '../features/invoices/InvoicesNavigator';
import DashboardNavigator from '../features/extras/dashboard/DashboardNavigator';
import CommunityNavigator from '../features/extras/community/CommunityNavigator';
import ProfilePhoto from '../features/extras/profile/ProfilePhoto';

// =====================================================================
//  PUNTO DE ACOPLE PARA LAS PARTES B Y C
//  Cada quien reemplaza SOLO sus líneas (así no hay conflictos en Git).
// =====================================================================

// PARTE B: Facturas (Módulos III y IV).
export const invoicesTab = {
  name: 'Facturas',
  icon: 'receipt-outline',
  component: InvoicesNavigator,
  hideHeader: true, // el navegador de facturas trae su propia cabecera
};

// PARTE C: reemplazar `component` (Dashboard V, Contenido y comunidad VII).
export const extraTabs = [
  { name: 'Dashboard', icon: 'stats-chart-outline', component: DashboardNavigator, hideHeader: true },
  { name: 'Comunidad', icon: 'chatbubbles-outline', component: CommunityNavigator, hideHeader: true },
];

// PARTE C: componente de la foto de perfil (Módulo VI). Se muestra arriba en la pantalla Perfil.
export const ProfileHeaderExtra = ProfilePhoto;
