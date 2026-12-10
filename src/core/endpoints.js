// Rutas del API del curso (https://factura.ia3x.com/apix/docs/).
// Es el único archivo donde viven las rutas, así cambiarlas es cuestión de un minuto.
export const ENDPOINTS = {
  login: '/auth/login',
  register: '/usuarios',
  recover: '/auth/reset',
  changePassword: '/auth/cambiar-clave',
  logout: '/auth/logout',
  me: '/auth/me',
  profilePhoto: '/auth/me/foto',
  clients: '/clientes',
  products: '/productos',
  rncLookup: (rnc) => `/rnc/${rnc}`,
  stats: '/estadisticas',

  // Parte C: rutas de adjuntos y comunidad.
  invoiceAttachments: (id) => `/facturas/${encodeURIComponent(id)}/adjuntos`,
  news: '/noticias',
  newsItem: (id) => `/noticias/${encodeURIComponent(id)}`,
  videos: '/videos',
  forum: '/foro/preguntas',
  thread: (id) => `/foro/preguntas/${encodeURIComponent(id)}`,
  replies: (id) => `/foro/preguntas/${encodeURIComponent(id)}/respuestas`,
};
