export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  department?: string;
  avatarUrl?: string;
  bio?: string;
  role: 'USER' | 'ADMIN';
  postCount?: number;
  followersCount?: number;
  followingCount?: number;
  followingIds?: number[];
}

export interface AuthResponse {
  token: string;
  user: User;
}
