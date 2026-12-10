import axios from 'axios';
import { API_BASE_URL, MATRICULA } from './config';

let token = null;
let onUnauthorized = () => {};
let rateLimitUntil = 0;

export const setToken = (t) => { token = t; };
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 20000 });

// Antes del login: Authorization = MATRÍCULA. Después: el token (sin "Bearer").
api.interceptors.request.use((config) => {
  const wait = rateLimitUntil - Date.now();
  if (wait > 0) {
    return Promise.reject(
      new ApiError(`Demasiadas solicitudes. Espera ${Math.ceil(wait / 1000)} s e intenta de nuevo.`, 429)
    );
  }
  if (!config.headers.has('Authorization')) {
    config.headers.Authorization = token || MATRICULA;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error instanceof ApiError) return Promise.reject(error);
    if (!error.response) {
      return Promise.reject(new ApiError('No hay conexión con el servidor. Revisa tu internet.', 0));
    }
    const { status, data, headers } = error.response;

    // 401 con sesión activa = token vencido: cerrar sesión y volver al login.
    if (status === 401 && token && error.config?.headers?.get('Authorization') === token) onUnauthorized();

    // 429: mostrar el mensaje y esperar antes de volver a llamar.
    if (status === 429) {
      const secs = Number(data?.reintentar_en) || Number(headers?.['retry-after']) || 10;
      rateLimitUntil = Date.now() + secs * 1000;
      return Promise.reject(new ApiError(data?.error || `Demasiadas solicitudes. Espera ${secs} s.`, 429, data));
    }

    const message =
      data?.error || data?.message || data?.mensaje ||
      (typeof data === 'string' && data.length < 200 ? data : null) ||
      `Error ${status} del servidor`;
    return Promise.reject(new ApiError(message, status, data));
  }
);

// Las listas pueden venir como [] o envueltas en { clientes | productos | data | items | results }.
export const unwrapList = (d) => (Array.isArray(d) ? d : d?.clientes ?? d?.productos ?? d?.data ?? d?.items ?? d?.results ?? []);
export const getId = (item) => item?.id ?? item?._id;
