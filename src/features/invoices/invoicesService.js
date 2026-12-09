import { api } from '../../core/api';
import { INVOICE_ENDPOINTS as EP } from './invoiceEndpoints';
import { normalizeInvoice, normalizeStatus } from './invoiceModel';

export const invoicesService = {
  async listPage(page = 1, pageSize = 20) {
    const { data } = await api.get(EP.list, { params: { pagina: page, por_pagina: pageSize } });
    const items = (data?.facturas ?? []).map(normalizeInvoice);
    const total = Number(data?.total);
    const hasMore = Number.isFinite(total) && total > 0 ? page * pageSize < total : items.length === pageSize;
    return { items, hasMore };
  },

  async get(id) {
    const { data } = await api.get(EP.detail(id));
    return normalizeInvoice(data?.factura);
  },

  // Emitir = una sola llamada, sin reintentos automáticos (las facturas son reales).
  // `uid` hace que el API ignore un reenvío de la misma factura.
  async emit(body) {
    const { data } = await api.post(EP.list, body);
    return normalizeInvoice(data?.factura);
  },

  async getStatus(id) {
    const { data } = await api.get(EP.status(id));
    return normalizeStatus(data);
  },

  // Link público temporal del PDF (se abre sin header de autenticación).
  async share(id, horas = 24) {
    const { data } = await api.post(EP.share(id), { horas });
    return { url: data?.url, whatsappUrl: data?.whatsapp_url };
  },
};
