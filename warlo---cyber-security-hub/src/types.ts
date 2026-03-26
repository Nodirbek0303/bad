export interface User {
  id: string;
  googleId: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface NewsItem {
  id: number;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  category: string;
  imageUrl: string;
  publishedAt: string;
}

export interface Tutorial {
  id: number;
  title: string;
  description: string;
  content: string;
  authorId: string;
  authorName: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  imageUrl: string;
  createdAt: string;
}
