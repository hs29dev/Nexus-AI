import axios from 'axios';

export type AuthUser = {
  name: string;
  email: string;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  withCredentials: true,
});

export const isUnauthenticated = (error: unknown) =>
  axios.isAxiosError(error) && error.response?.status === 401;

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Array<{ msg?: string }> }
      | undefined;
    return data?.errors?.[0]?.msg || data?.message || fallback;
  }

  return error instanceof Error ? error.message : fallback;
};

export const loginUser = async (email: string, password: string): Promise<AuthUser> => {
  const response = await api.post<AuthUser>('/user/login', { email, password });
  return response.data;
};

export const signupUser = async (
  name: string,
  email: string,
  password: string,
): Promise<AuthUser> => {
  const response = await api.post<AuthUser>('/user/signup', { name, email, password });
  return response.data;
};

export const checkAuthStatus = async (): Promise<AuthUser> => {
  const response = await api.post<AuthUser>('/user/auth-status', {});
  return response.data;
};

export const logoutUser = async () => {
  await api.get('/user/logout');
};
