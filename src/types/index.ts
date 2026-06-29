import type { UserRole } from '../store/authStore';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  permissions?: string[];
  createdAt: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string;
  coverImage?: string;
  status: 'draft' | 'pending' | 'published' | 'archived';
  views: number;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}
