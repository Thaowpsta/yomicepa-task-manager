export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
}

export interface SignupRequest {
  email: string;
  fullName: string;
  password: string;
}

export interface SignupResponse {
  message: string;
}

export interface SigninRequest {
  email: string;
  password: string;
}

export interface SigninResponse {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: string;
}

export interface ApiErrorResponse {
  error?: {
    code?: string;
    message?: string;
  };
}