import { api, unwrapList } from './api';

// Servicio CRUD genérico. TODO: confirmar el nombre del parámetro de búsqueda ("search").
export const createCrudService = (path) => ({
  list: async (search) => {
    const { data } = await api.get(path, { params: search ? { search } : undefined });
    return unwrapList(data);
  },
  create: async (body) => (await api.post(path, body)).data,
  update: async (id, body) => (await api.put(`${path}/${id}`, body)).data,
  remove: async (id) => (await api.delete(`${path}/${id}`)).data,
});
