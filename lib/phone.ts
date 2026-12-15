// Phone helpers shared by the checkout, register and profile forms.

// What the customer sees while typing: 071 234 5678
// The space appears together with the next digit, so Backspace never fights it.
export function formatPhoneInput(raw: string): string {
  let digits = raw.replace(/\D/g, "");

  // Pasted +27 71 234 5678 (or 27712345678) becomes 0712345678
  if (raw.trim().startsWith("+27")) digits = "0" + digits.slice(2);
  else if (digits.startsWith("27") && digits.length >= 11) digits = "0" + digits.slice(2);

  digits = digits.slice(0, 10);
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10)]
    .filter(Boolean)
    .join(" ");
}