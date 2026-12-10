import { api, unwrapList } from './api';

// Servicio CRUD genérico. El API busca con el parámetro "q" (máx. 100 por página).
export const createCrudService = (path) => ({
  list: async (search) => {
    const { data } = await api.get(path, { params: { por_pagina: 100, ...(search ? { q: search } : {}) } });
    return unwrapList(data);
  },
  create: async (body) => (await api.post(path, body)).data,
  update: async (id, body) => (await api.put(`${path}/${id}`, body)).data,
  remove: async (id) => (await api.delete(`${path}/${id}`)).data,
});
