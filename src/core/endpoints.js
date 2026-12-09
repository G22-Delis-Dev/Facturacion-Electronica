// TODO (equipo): ajustar TODAS las rutas según la documentación del API del mandato.
// Es el único archivo donde viven las rutas, así cambiarlas es cuestión de un minuto.
export const ENDPOINTS = {
  login: '/auth/login',
  register: '/auth/register',
  recover: '/auth/recover',
  changePassword: '/auth/change-password',
  clients: '/clients',
  products: '/products',
  rncLookup: (rnc) => `/dgii/rnc/${rnc}`,
};
