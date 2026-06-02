import api from './api';
import type { User } from '../models/user';

export const userService = {
  getUserProfile: async (id: number): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },

  updateProfile: async (id: number, userData: Partial<User>): Promise<User> => {
    const response = await api.put<User>(`/users/${id}`, userData);
    return response.data;
  },

  getSuggestedUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/users/suggested');
    return response.data;
  },

  followUser: async (id: number): Promise<void> => {
    await api.post(`/users/${id}/follow`);
  },

  unfollowUser: async (id: number): Promise<void> => {
    await api.post(`/users/${id}/unfollow`);
  },

  searchUsers: async (query: string): Promise<User[]> => {
    const response = await api.get<User[]>(`/users/search?q=${query}`);
    return response.data;
  },

  getFollowers: async (id: number): Promise<User[]> => {
    const response = await api.get<User[]>(`/users/${id}/followers`);
    return response.data;
  },

  getFollowing: async (id: number): Promise<User[]> => {
    const response = await api.get<User[]>(`/users/${id}/following`);
    return response.data;
  }
};
