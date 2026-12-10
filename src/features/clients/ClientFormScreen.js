import React, { useLayoutEffect, useState } from 'react';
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

  useLayoutEffect(() => {
    navigation.setOptions({ title: editing ? 'Editar cliente' : 'Nuevo cliente' });
  }, [navigation, editing]);

  // Al crear: cuando el RNC es válido y se sale del campo, consultar la DGII.
  const onFieldBlur = async (key, values, setValues) => {
    if (editing || key !== 'rnc' || !isValidRnc(values.rnc)) return;
    try {
      setHint('Consultando la DGII...');
      const info = await clientsService.lookupRnc(values.rnc);
      if (info.nombre) {
        setValues((v) => ({ ...v, nombre: info.nombre }));
        setHint('Datos cargados desde la DGII.');
      } else {
        setHint('La DGII no devolvió datos para ese RNC. Escribe el nombre manualmente.');
      }
    } catch (e) {
      setHint(`No se pudo consultar la DGII: ${e.message}`);
    }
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
      onSubmit={onSubmit}
      submitLabel={editing ? 'Guardar cambios' : 'Crear cliente'}
    />
  );
}
