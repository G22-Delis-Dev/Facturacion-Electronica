import React from 'react';
import EntityPicker from '../../core/components/EntityPicker';
import { clientsService } from './clientsService';

// Uso (Parte B): <ClientPicker visible={open} onClose={...} onSelect={(cliente) => ...} />
export default function ClientPicker(props) {
  return <EntityPicker {...props} service={clientsService} titleKey="nombre" subtitleKey="rnc" title="Elegir cliente" />;
}
