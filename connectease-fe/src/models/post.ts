import type { User } from './user';

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  author: User;
}

export interface Post {
  id: number;
  content: string;
  imageUrl?: string;
  createdAt: string;
  author: User;
  comments: Comment[];
  likes: User[];
}
