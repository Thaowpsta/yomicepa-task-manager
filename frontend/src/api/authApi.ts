import type {
  SigninRequest,
  SigninResponse,
  SignupRequest,
  SignupResponse
} from "../types/auth";
import { httpClient } from "./httpClient";

export const signup = async (input: SignupRequest): Promise<SignupResponse> => {
  const response = await httpClient.post<SignupResponse>("/auth/signup", input);
  return response.data;
};

export const signin = async (input: SigninRequest): Promise<SigninResponse> => {
  const response = await httpClient.post<SigninResponse>("/auth/signin", input);
  return response.data;
};