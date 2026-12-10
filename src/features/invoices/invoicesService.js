import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { api } from '../../core/api';
import { API_BASE_URL } from '../../core/config';
import { loadSession } from '../../core/authStorage';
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

  // Totales calculados por el API (ITBIS por tasa, avisos de validación) antes de emitir.
  async calculate(body) {
    const { data } = await api.post(EP.calc, body);
    return data?.calculo ?? null;
  },

  // Descarga el PDF (GET /facturas/{id}/pdf con el token) y lo abre con el visor del teléfono.
  async openPdf(id, ncf) {
    const { token } = await loadSession();
    const file = new File(Paths.cache, `factura-${ncf || id}.pdf`);
    if (file.exists) file.delete();
    const saved = await File.downloadFileAsync(`${API_BASE_URL}${EP.pdf(id)}`, file, {
      headers: { Authorization: token },
    });
    if (await File.canPreview(saved)) await File.preview(saved);
    else await Sharing.shareAsync(saved.uri, { mimeType: 'application/pdf', dialogTitle: 'Abrir PDF' });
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
