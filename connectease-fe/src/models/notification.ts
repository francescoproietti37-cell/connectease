import type { User } from "./user";

export interface Notification {
  id: number;
  content: string;
  type: 'LIKE' | 'COMMENT' | 'FOLLOW';
  createdAt: string;
  read: boolean;
  sender: User;
  targetId: number;
}
