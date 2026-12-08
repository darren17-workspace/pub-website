// lib/authValidation.ts
import type { FieldResult } from "@/lib/checkoutValidation";

export function validateEmail(input: string): FieldResult {
  const value = input.trim().toLowerCase();
  if (value.length === 0) return { ok: false, error: "Enter your email address." };
  if (value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    return { ok: false, error: "Enter a valid email address, e.g. name@example.com." };
  }
  return { ok: true, value };
}

// Passwords are never trimmed or changed
export function validatePassword(input: string): FieldResult {
  if (input.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  if (input.length > 72) {
    return { ok: false, error: "Password must be 72 characters or fewer." };
  }
  if (!/[A-Za-z]/.test(input) || !/\d/.test(input)) {
    return { ok: false, error: "Password needs at least one letter and one number." };
  }
  return { ok: true, value: input };
}

export function validatePasswordMatch(password: string, confirm: string): FieldResult {
  if (confirm.length === 0) return { ok: false, error: "Type your password again." };
  if (password !== confirm) return { ok: false, error: "The two passwords do not match." };
  return { ok: true, value: confirm };
}

// Expects a date in YYYY-MM-DD form, which is what a date input gives
export function validateDob(input: string, minAge = 18): FieldResult {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return { ok: false, error: "Enter your date of birth." };
  }
  const [y, m, d] = input.split("-").map(Number);
  const dob = new Date(y, m - 1, d);
  if (dob.getFullYear() !== y || dob.getMonth() !== m - 1 || dob.getDate() !== d) {
    return { ok: false, error: "That date does not exist." };
  }

  const today = new Date();
  if (dob > today) return { ok: false, error: "Date of birth cannot be in the future." };

  let age = today.getFullYear() - y;
  const hadBirthday =
    today.getMonth() > m - 1 || (today.getMonth() === m - 1 && today.getDate() >= d);
  if (!hadBirthday) age -= 1;

  if (age < minAge) return { ok: false, error: `You must be ${minAge} or older to register.` };
  if (age > 120) return { ok: false, error: "Check the year of your date of birth." };
  return { ok: true, value: input };
}