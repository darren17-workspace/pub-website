// lib/checkoutValidation.ts

export type FieldResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

export type IdResult =
  | { ok: true; value: string; age: number; dob: string }
  | { ok: false; error: string };

export function validateName(input: string): FieldResult {
  const value = input.trim().replace(/\s+/g, " ");
  if (value.length < 2) return { ok: false, error: "Enter your full name." };
  if (!/^[\p{L}][\p{L} '’-]*$/u.test(value)) {
    return {
      ok: false,
      error: "Name can only contain letters, spaces, hyphens and apostrophes.",
    };
  }
  return { ok: true, value };
}

export function validatePhone(input: string): FieldResult {
  let digits = input.replace(/[\s\-()]/g, "");
  if (digits.startsWith("+27")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("27") && digits.length === 11) digits = "0" + digits.slice(2);

  if (!/^0[6-8]\d{8}$/.test(digits)) {
    return { ok: false, error: "Enter a valid SA cellphone number, e.g. 071 234 5678." };
  }
  return { ok: true, value: digits };
}

export function validateAddress(input: string): FieldResult {
  const value = input.trim().replace(/\s+/g, " ");
  if (value.length < 10) {
    return { ok: false, error: "Enter the full delivery address (street/stand number, area, extension)." };
  }
  return { ok: true, value };
}

// Luhn check: the last digit of an SA ID is a check digit
function luhnValid(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

export function validateSaId(input: string, minAge = 18): IdResult {
  const value = input.replace(/\s/g, "");
  if (!/^\d{13}$/.test(value)) {
    return { ok: false, error: "ID number must be exactly 13 digits." };
  }

  // Date of birth is the first 6 digits: YYMMDD
  const yy = Number(value.slice(0, 2));
  const mm = Number(value.slice(2, 4));
  const dd = Number(value.slice(4, 6));
  const currentYY = new Date().getFullYear() % 100;
  const year = yy > currentYY ? 1900 + yy : 2000 + yy;

  const dob = new Date(year, mm - 1, dd);
  if (dob.getFullYear() !== year || dob.getMonth() !== mm - 1 || dob.getDate() !== dd) {
    return { ok: false, error: "That ID number has an invalid date of birth." };
  }

  if (value[10] !== "0" && value[10] !== "1") {
    return { ok: false, error: "That ID number is not valid." };
  }
  if (!luhnValid(value)) {
    return { ok: false, error: "That ID number is not valid. Check for a typing mistake." };
  }

  const today = new Date();
  let age = today.getFullYear() - year;
  const hadBirthday =
    today.getMonth() > mm - 1 || (today.getMonth() === mm - 1 && today.getDate() >= dd);
  if (!hadBirthday) age -= 1;

  if (age < minAge) {
    return { ok: false, error: `You must be ${minAge} or older to order alcohol.` };
  }

  return { ok: true, value, age, dob: dob.toISOString().slice(0, 10) };
}