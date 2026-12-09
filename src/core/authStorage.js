import * as SecureStore from 'expo-secure-store';

const K = { token: 'session_token', user: 'session_user', mustChange: 'must_change_password' };

export async function saveSession(token, user) {
  await SecureStore.setItemAsync(K.token, token);
  await SecureStore.setItemAsync(K.user, JSON.stringify(user ?? {}));
}

export async function loadSession() {
  const token = await SecureStore.getItemAsync(K.token);
  const raw = await SecureStore.getItemAsync(K.user);
  return { token, user: raw ? JSON.parse(raw) : null };
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(K.token);
  await SecureStore.deleteItemAsync(K.user);
}

export async function setMustChange(value) {
  if (value) await SecureStore.setItemAsync(K.mustChange, '1');
  else await SecureStore.deleteItemAsync(K.mustChange);
}

export async function getMustChange() {
  return (await SecureStore.getItemAsync(K.mustChange)) === '1';
}
