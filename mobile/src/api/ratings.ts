import apiClient from '../config/api';
import { Rating } from '../types';

export interface CreateRatingRequest {
  storeId: string;
  orderId: string;
  rating: number;
  comment?: string;
}

export const ratingsApi = {
  create: async (data: CreateRatingRequest): Promise<Rating> => {
    const response = await apiClient.post<Rating>('/ratings', data);
    return response.data;
  },

  getByStore: async (storeId: string): Promise<Rating[]> => {
    const response = await apiClient.get<Rating[]>(`/ratings/store/${storeId}`);
    return response.data;
  },

  getAverage: async (storeId: string): Promise<{ average: number; count: number }> => {
    const response = await apiClient.get(`/ratings/store/${storeId}/average`);
    return response.data;
  },

  getByOrder: async (orderId: string): Promise<Rating | null> => {
    const response = await apiClient.get<Rating | null>(`/ratings/order/${orderId}`);
    return response.data;
  },
};

