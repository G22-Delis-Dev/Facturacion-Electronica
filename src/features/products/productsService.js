import { createCrudService } from '../../core/crudService';
import { ENDPOINTS } from '../../core/endpoints';

export const productsService = createCrudService(ENDPOINTS.products);
