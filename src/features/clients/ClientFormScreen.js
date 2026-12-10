import React, { useLayoutEffect, useRef, useState } from 'react';
import CrudForm from '../../core/components/CrudForm';
import { getId } from '../../core/api';
import { email, isValidRnc, required, rnc } from '../../core/validators';
import { clientsService } from './clientsService';

// TODO (equipo): alinear las claves (nombre, rnc, ...) con los campos reales del API.
export const CLIENT_FIELDS = [
  { key: 'rnc', label: 'RNC o cédula', keyboardType: 'number-pad', rules: [required, rnc] },
  { key: 'nombre', label: 'Nombre o razón social', autoCapitalize: 'words', rules: [required] },
  { key: 'correo', label: 'Correo (opcional)', keyboardType: 'email-address', rules: [(v) => (v ? email(v) : null)] },
  { key: 'telefono', label: 'Teléfono (opcional)', keyboardType: 'phone-pad', rules: [] },
  { key: 'direccion', label: 'Dirección (opcional)', multiline: true, autoCapitalize: 'sentences', rules: [] },
];

export default function ClientFormScreen({ navigation, route }) {
  const client = route.params?.client;
  const editing = !!client;
  const [hint, setHint] = useState('');
  const [looking, setLooking] = useState(false);
  const lastRnc = useRef(null); // evita consultar dos veces el mismo RNC (botón + salir del campo)

  useLayoutEffect(() => {
    navigation.setOptions({ title: editing ? 'Editar cliente' : 'Nuevo cliente' });
  }, [navigation, editing]);

  // Consulta el RNC en la DGII (GET /rnc/{rnc}) y llena el nombre.
  const lookup = async (values, setValues) => {
    if (!isValidRnc(values.rnc)) {
      setHint('Escribe un RNC (9 dígitos) o cédula (11 dígitos) válido para consultarlo.');
      return;
    }
    if (lastRnc.current === values.rnc) return;
    lastRnc.current = values.rnc;
    try {
      setLooking(true);
      setHint('Consultando la DGII...');
      const info = await clientsService.lookupRnc(values.rnc);
      if (info.nombre) {
        setValues((v) => ({ ...v, nombre: info.nombre }));
        setHint('Datos cargados desde la DGII.');
      } else {
        setHint('La DGII no devolvió datos para ese RNC. Escribe el nombre manualmente.');
      }
    } catch (e) {
      lastRnc.current = null;
      setHint(`No se pudo consultar la DGII: ${e.message}`);
    } finally {
      setLooking(false);
    }
  };

  // Al crear: también se consulta sola al salir del campo RNC si es válido.
  const onFieldBlur = (key, values, setValues) => {
    if (editing || key !== 'rnc' || !isValidRnc(values.rnc)) return;
    lookup(values, setValues);
  };

  const onSubmit = async (values) => {
    if (editing) await clientsService.update(getId(client), values);
    else await clientsService.create(values);
    navigation.goBack();
  };

  return (
    <CrudForm
      fields={CLIENT_FIELDS}
      initial={client || {}}
      hint={hint}
      onFieldBlur={onFieldBlur}
      fieldAction={editing ? null : { key: 'rnc', title: 'Consultar RNC en la DGII', loading: looking, onPress: lookup }}
      onSubmit={onSubmit}
      submitLabel={editing ? 'Guardar cambios' : 'Crear cliente'}
    />
  );
}
