import type { Trend } from '../models/trend';
import api from './api';

export const trendService = {
  getTopTrends: async (): Promise<Trend[]> => {
    const response = await api.get<Trend[]>('/trends');
    return response.data;
  }
};
