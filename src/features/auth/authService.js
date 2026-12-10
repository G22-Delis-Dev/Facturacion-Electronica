import { api, ApiError } from '../../core/api';
import { ENDPOINTS } from '../../core/endpoints';

// Campos según la documentación del API: correo, clave, nombre, apellido, actual, nueva.

export async function login(emailValue, password) {
  const { data } = await api.post(ENDPOINTS.login, { correo: emailValue, clave: password });
  const token = data?.token;
  if (!token) throw new ApiError('El servidor no devolvió un token de sesión.', 500, data);
  const user = data?.usuario ?? { correo: emailValue };
  return { token, user, mustChange: data?.debe_cambiar_clave === true };
}

export async function register({ nombre, apellido, email, password }) {
  const { data } = await api.post(ENDPOINTS.register, { nombre, apellido, correo: email, clave: password });
  return data;
}

// Devuelve la clave temporal que el API entrega para mostrarla en pantalla.
export async function recoverPassword(emailValue) {
  const { data } = await api.post(ENDPOINTS.recover, { correo: emailValue });
  const temp = data?.clave_temporal;
  if (!temp) throw new ApiError('El servidor no devolvió una clave temporal.', 500, data);
  return String(temp);
}

export async function changePassword(currentPassword, newPassword) {
  const { data } = await api.post(ENDPOINTS.changePassword, { actual: currentPassword, nueva: newPassword });
  return data;
}

// Invalida el token en el servidor. Si falla (sin internet), igual se cierra la sesión en el teléfono.
export async function logout() {
  try { await api.post(ENDPOINTS.logout); } catch (e) { /* se ignora */ }
}
