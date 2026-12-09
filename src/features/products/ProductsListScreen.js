import React from 'react';
import CrudList from '../../core/components/CrudList';
import { productsService } from './productsService';

export default function ProductsListScreen({ navigation }) {
  return (
    <CrudList
      service={productsService}
      titleKey="nombre"
      subtitleKey="precio"
      searchPlaceholder="Buscar producto"
      addLabel="Nuevo producto"
      emptyText="Aún no tienes productos. Crea el primero."
      onAdd={() => navigation.navigate('ProductForm')}
      onEdit={(product) => navigation.navigate('ProductForm', { product })}
    />
  );
}
