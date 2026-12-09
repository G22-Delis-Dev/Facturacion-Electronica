import { api, ApiError } from '../../core/api';
import { ENDPOINTS } from '../../core/endpoints';

// TODO (equipo): confirmar nombres de campos de request/response con la documentación del API.

export async function login(emailValue, password) {
  const { data } = await api.post(ENDPOINTS.login, { email: emailValue, password });
  const token = data?.token ?? data?.accessToken ?? data?.data?.token;
  if (!token) throw new ApiError('El servidor no devolvió un token de sesión.', 500, data);
  const user = data?.user ?? data?.usuario ?? data?.data?.user ?? { email: emailValue };
  return { token, user };
}

export async function register({ nombre, email, password }) {
  const { data } = await api.post(ENDPOINTS.register, { nombre, email, password });
  return data;
}

// Devuelve la clave temporal que el API entrega para mostrarla en pantalla.
export async function recoverPassword(emailValue) {
  const { data } = await api.post(ENDPOINTS.recover, { email: emailValue });
  const temp = data?.claveTemporal ?? data?.temporaryPassword ?? data?.tempPassword ?? data?.password ?? data?.data?.password;
  if (!temp) throw new ApiError('El servidor no devolvió una clave temporal.', 500, data);
  return String(temp);
}

export async function changePassword(currentPassword, newPassword) {
  const { data } = await api.post(ENDPOINTS.changePassword, { currentPassword, newPassword });
  return data;
}
