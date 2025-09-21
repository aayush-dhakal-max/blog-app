export interface User {
  id: number;
  name: string;
  email: string;
  type?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Post {
  id: number;
  title: string;
  content: string | null; // can be HTML or plain text
  category?: Category | null;
  author?: User | null;
  is_active?: "Yes" | "No" | string;
  created_at?: string; // ISO date string
  updated_at?: string; // ISO date string
}

export interface Category {
  id: number;
  name: string;
  content?: string | null;
}

export interface PostsListResponse {
  data: Post[];
}
