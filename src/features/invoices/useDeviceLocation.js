import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

// Ubicación GPS real del teléfono (se rechaza si el sistema la marca como simulada).
export function useDeviceLocation() {
  const [state, setState] = useState({ status: 'loading', coords: null, error: null });

  const request = useCallback(async () => {
    setState({ status: 'loading', coords: null, error: null });
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') throw new Error('Necesitamos el permiso de ubicación para emitir facturas.');
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (pos.mocked) throw new Error('Se detectó una ubicación simulada. Desactívala para emitir.');
      setState({
        status: 'ok',
        coords: { latitud: pos.coords.latitude, longitud: pos.coords.longitude },
        error: null,
      });
    } catch (e) {
      setState({ status: 'error', coords: null, error: e.message || 'No se pudo obtener la ubicación.' });
    }
  }, []);

  useEffect(() => { request(); }, [request]);
  return { ...state, request };
}
