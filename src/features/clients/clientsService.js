import { api } from '../../core/api';
import { createCrudService } from '../../core/crudService';
import { ENDPOINTS } from '../../core/endpoints';

export const clientsService = {
  ...createCrudService(ENDPOINTS.clients),
  // Consulta el RNC en la DGII: responde { contribuyente: { nombre, nombre_comercial, estado, ... } }.
  lookupRnc: async (rnc) => {
    const { data } = await api.get(ENDPOINTS.rncLookup(String(rnc).replace(/-/g, '')));
    const d = data?.contribuyente ?? {};
    return { nombre: d.nombre ?? '', nombre_comercial: d.nombre_comercial ?? '', estado: d.estado ?? '' };
  },
};
