import React, { useLayoutEffect } from 'react';
import CrudForm from '../../core/components/CrudForm';
import { getId } from '../../core/api';
import { positiveNumber, required } from '../../core/validators';
import { productsService } from './productsService';

// TODO (equipo): alinear las claves (nombre, precio, ...) con los campos reales del API.
export const PRODUCT_FIELDS = [
  { key: 'nombre', label: 'Nombre del producto', autoCapitalize: 'sentences', rules: [required] },
  { key: 'precio', label: 'Precio unitario', keyboardType: 'decimal-pad', rules: [required, positiveNumber] },
  { key: 'descripcion', label: 'Descripción (opcional)', multiline: true, autoCapitalize: 'sentences', rules: [] },
];

export default function ProductFormScreen({ navigation, route }) {
  const product = route.params?.product;
  const editing = !!product;

  useLayoutEffect(() => {
    navigation.setOptions({ title: editing ? 'Editar producto' : 'Nuevo producto' });
  }, [navigation, editing]);

  const onSubmit = async (values) => {
    const body = { ...values, precio: Number(values.precio) };
    if (editing) await productsService.update(getId(product), body);
    else await productsService.create(body);
    navigation.goBack();
  };

  return (
    <CrudForm
      fields={PRODUCT_FIELDS}
      initial={product || {}}
      onSubmit={onSubmit}
      submitLabel={editing ? 'Guardar cambios' : 'Crear producto'}
    />
  );
}
