export interface PasswordRule {
  id: string;
  label: string;
  isValid: boolean;
}

export const getPasswordRules = (password: string): PasswordRule[] => [
  { id: "length", label: "At least 8 characters", isValid: password.length >= 8 },
  { id: "letter", label: "At least 1 letter", isValid: /[A-Za-z]/.test(password) },
  { id: "number", label: "At least 1 number", isValid: /\d/.test(password) },
  { id: "special", label: "At least 1 special character", isValid: /[^A-Za-z0-9\s]/.test(password) }
];

export const isPasswordValid = (password: string): boolean =>
  getPasswordRules(password).every((rule) => rule.isValid);