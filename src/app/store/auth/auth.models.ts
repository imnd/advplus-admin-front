export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  status: 'idle' | 'loading' | 'success' | 'error';
  errorMessage: string | null;
}

export const initialState: AuthState = {
  user: null,
  token: null,
  status: 'idle',
  errorMessage: null
};
