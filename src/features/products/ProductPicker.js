import React from 'react';
import EntityPicker from '../../core/components/EntityPicker';
import { productsService } from './productsService';

// Uso (Parte B): <ProductPicker visible={open} onClose={...} onSelect={(producto) => ...} />
export default function ProductPicker(props) {
  return <EntityPicker {...props} service={productsService} titleKey="nombre" subtitleKey="precio" title="Elegir producto" />;
}
