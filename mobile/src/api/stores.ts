import apiClient from '../config/api';
import { Store } from '../types';

export const storesApi = {
  getAll: async (activeOnly: boolean = true): Promise<Store[]> => {
    const response = await apiClient.get<Store[]>('/stores', {
      params: { activeOnly: String(activeOnly) },
    });
    return response.data;
  },

  getById: async (id: string): Promise<Store> => {
    const response = await apiClient.get<Store>(`/stores/${id}`);
    return response.data;
  },

  getShipments: async (storeId: string): Promise<any[]> => {
    const response = await apiClient.get(`/stores/${storeId}/shipments`);
    return response.data;
  },

  getItems: async (
    storeId: string,
    filters?: { category?: string; inStock?: boolean; search?: string },
  ): Promise<any[]> => {
    const params: any = {};
    if (filters) {
      if (filters.category !== undefined) params.category = filters.category;
      if (filters.inStock !== undefined) params.inStock = String(filters.inStock);
      if (filters.search !== undefined) params.search = filters.search;
    }
    const response = await apiClient.get(`/stores/${storeId}/items`, {
      params,
    });
    return response.data;
  },
};

