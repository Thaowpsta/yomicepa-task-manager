export interface SignupRequestDto {
  email: string;
  fullName: string;
  password: string;
}

export interface SigninRequestDto {
  email: string;
  password: string;
}

export interface SignupResponseDto {
  message: string;
}

export interface SigninResponseDto {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
}