// Normalise a phone number typed by a visitor to +<digits>. Returns "" when it cannot be a real number.
// Numbers without a country code are treated as Malaysian ("012-345 6789", "12 345 6789" and
// "60123456789" all become "+60123456789"). Shared by the API and the landing-page form.
export function normalisePhone(value) {
  const text = String(value ?? "").normalize("NFKC").trim();
  if (!/^[+(]?[\d\s().\-–]+$/.test(text)) return "";
  const digits = text.replace(/\D/g, "");
  if (text.startsWith("+") || digits.startsWith("00")) {
    const international = digits.replace(/^00/, "");
    if (!international.startsWith("60")) return /^[1-9]\d{7,14}$/.test(international) ? `+${international}` : "";
    return malaysian(international.slice(2));
  }
  return malaysian(digits.startsWith("60") ? digits.slice(2) : digits);
}

// National part without the leading 0: mobile 1x + 7–8 digits, landline 3–9 + 7–8 digits.
function malaysian(national) {
  const number = national.replace(/^0/, "");
  return /^(1\d{8,9}|[3-9]\d{7,8})$/.test(number) ? `+60${number}` : "";
}
