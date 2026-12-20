export interface AuthUser {
  id: string;
  name: string;
  email: string;
  location: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends AuthCredentials {
  name: string;
  location: string;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  data?: {
    errors?: Array<{
      field: string;
      message: string;
    }>;
  } | null;
}
