export function passwordError(password: string) {
  if (!password) return "";
  if (!/[a-z]/.test(password)) return "Password must contain a lowercase letter";
  if (!/[A-Z]/.test(password)) return "Password must contain an uppercase letter";
  if (!/\d/.test(password)) return "Password must contain a number";
  if (password.length < 8) return "Password must have at least 8 characters";
  return "";
}

export function emailError(email: string) {
  if (!email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "";
  return "Enter a valid email";
}
