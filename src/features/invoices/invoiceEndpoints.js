// Rutas del API de facturas (Parte B). Documentación: https://factura.ia3x.com/apix/docs/
// Se mantienen aquí para no chocar con los cambios de la Parte A en core/endpoints.js.
export const INVOICE_ENDPOINTS = {
  list: '/facturas',                              // GET ?pagina=&por_pagina=  /  POST (emitir)
  detail: (id) => `/facturas/${id}`,              // GET
  calc: '/facturas/calcular',                     // POST: totales antes de emitir (no toca la DGII)
  status: (id) => `/facturas/${id}/estado`,       // GET (polling hasta es_final)
  pdf: (id) => `/facturas/${id}/pdf`,             // GET application/pdf (requiere el header Authorization)
  share: (id) => `/facturas/${id}/compartir`,     // POST -> link público temporal del PDF
};
