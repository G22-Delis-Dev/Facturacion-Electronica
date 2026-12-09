import { api } from '../../core/api';
import { createCrudService } from '../../core/crudService';
import { ENDPOINTS } from '../../core/endpoints';

export const clientsService = {
  ...createCrudService(ENDPOINTS.clients),
  // Consulta el RNC en la DGII. TODO: confirmar nombres de campos de la respuesta.
  lookupRnc: async (rnc) => {
    const { data } = await api.get(ENDPOINTS.rncLookup(String(rnc).replace(/-/g, '')));
    const d = data?.data ?? data ?? {};
    return { nombre: d.nombre ?? d.razonSocial ?? d.name ?? d.razon_social ?? '' };
  },
};
