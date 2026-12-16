import type { PreferencesResponse, UpdateUserPreferencesPayload, UserPreferences } from "../types/preferences";
import { httpClient } from "./httpClient";

export const getPreferences = async (): Promise<UserPreferences> => {
  const response = await httpClient.get<PreferencesResponse>("/users/me/preferences");
  return response.data.data;
};

export const updatePreferences = async (payload: UpdateUserPreferencesPayload): Promise<UserPreferences> => {
  const response = await httpClient.patch<PreferencesResponse>("/users/me/preferences", payload);
  return response.data.data;
};
