import React from 'react';
import CrudList from '../../core/components/CrudList';
import { clientsService } from './clientsService';

export default function ClientsListScreen({ navigation }) {
  return (
    <CrudList
      service={clientsService}
      titleKey="nombre"
      subtitleKey="rnc"
      searchPlaceholder="Buscar cliente por nombre o RNC"
      addLabel="Nuevo cliente"
      emptyText="Aún no tienes clientes. Crea el primero."
      onAdd={() => navigation.navigate('ClientForm')}
      onEdit={(client) => navigation.navigate('ClientForm', { client })}
    />
  );
}
