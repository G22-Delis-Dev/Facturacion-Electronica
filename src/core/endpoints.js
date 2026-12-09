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

  // Parte C: rutas de adjuntos y comunidad.
  invoiceAttachments: (id) => `/facturas/${encodeURIComponent(id)}/adjuntos`,
  news: '/noticias',
  newsItem: (id) => `/noticias/${encodeURIComponent(id)}`,
  videos: '/videos',
  forum: '/foro/preguntas',
  thread: (id) => `/foro/preguntas/${encodeURIComponent(id)}`,
  replies: (id) => `/foro/preguntas/${encodeURIComponent(id)}/respuestas`,
};
