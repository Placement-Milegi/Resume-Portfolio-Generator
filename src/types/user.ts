export interface User {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  plan: 'free' | 'pro' | 'enterprise';
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  session: any | null;
  loading: boolean;
  isDemoMode: boolean;
}

export interface ProjectSummary {
  id: string;
  title: string;
  type: 'resume' | 'portfolio';
  template: string;
  updatedAt: string;
  thumbnail?: string;
}
