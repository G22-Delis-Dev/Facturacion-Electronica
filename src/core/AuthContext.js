import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { api, setToken, setUnauthorizedHandler } from './api';
import { ENDPOINTS } from './endpoints';
import { clearSession, getMustChange, loadSession, saveSession, setMustChange } from './authStorage';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [token, setTokenState] = useState(null);
  const [user, setUser] = useState(null);
  const [mustChange, setMustChangeState] = useState(false);

  const signOut = useCallback(async () => {
    setToken(null);
    await clearSession();
    setTokenState(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      signOut();
      Alert.alert('Sesión expirada', 'Inicia sesión nuevamente para continuar.');
    });
    (async () => {
      const s = await loadSession();
      if (s.token) {
        setToken(s.token);
        setTokenState(s.token);
        setUser(s.user);
        // Comprueba que la sesión guardada siga vigente; si el token venció (401) se vuelve al login.
        api.get(ENDPOINTS.me).then(({ data }) => data?.usuario && setUser(data.usuario)).catch(() => {});
      }
      setMustChangeState(await getMustChange());
      setLoading(false);
    })();
  }, [signOut]);

  const signIn = useCallback(async (t, u) => {
    setToken(t);
    await saveSession(t, u);
    setTokenState(t);
    setUser(u);
  }, []);

  const markMustChange = useCallback(async (value) => {
    await setMustChange(value);
    setMustChangeState(value);
  }, []);

  const value = useMemo(
    () => ({ loading, token, user, mustChange, signIn, signOut, markMustChange }),
    [loading, token, user, mustChange, signIn, signOut, markMustChange]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
