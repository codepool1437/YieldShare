import type { AuthCredentials, RegisterCredentials } from "../types/auth";

export function validateLogin(values: AuthCredentials) {
  const errors: Partial<Record<keyof AuthCredentials, string>> = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Enter your password.";
  return errors;
}
export function validateRegistration(values: RegisterCredentials) {
  const errors: Partial<Record<keyof RegisterCredentials, string>> = validateLogin(values);
  if (!values.name.trim()) errors.name = "Enter your name.";
  if (!values.location.trim()) errors.location = "Enter your town or region.";
  if ([...values.password].length < 12) errors.password = "Use at least 12 characters.";
  else if (new TextEncoder().encode(values.password).length > 72) errors.password = "Use a password of at most 72 UTF-8 bytes.";
  return errors;
}
