import type { Post } from '../models/post';
import api from './api';

export const postService = {
  getPosts: async (): Promise<Post[]> => {
    const response = await api.get<Post[]>('/posts');
    return response.data;
  },

  getPostById: async (id: number): Promise<Post> => {
    const response = await api.get<Post>(`/posts/${id}`);
    return response.data;
  },

  createPost: async (content: string, imageUrl?: string): Promise<Post> => {
    const response = await api.post<Post>('/posts', { content, imageUrl });
    return response.data;
  },

  likePost: async (id: number): Promise<void> => {
    await api.post(`/posts/${id}/like`);
  },

  deletePost: async (id: number): Promise<void> => {
    await api.delete(`/posts/${id}`);
  },

  addComment: async (postId: number, content: string): Promise<void> => {
    await api.post(`/posts/${postId}/comments`, { content });
  },

  searchPosts: async (query: string): Promise<Post[]> => {
    const response = await api.get<Post[]>(`/posts/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },
  
  getUserPosts: async (userId: number): Promise<Post[]> => {
    const response = await api.get<Post[]>(`/posts/user/${userId}`);
    return response.data;
  },

  getUserComments: async (userId: number): Promise<Comment[]> => {
    const response = await api.get<Comment[]>(`/posts/user/${userId}/comments`);
    return response.data;
  },
};
