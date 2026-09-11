export const digitsOnly = (value) => String(value || "").replace(/\D/g, "");

export const toE164 = (countryCode, phoneNo) => {
  const cc = digitsOnly(countryCode);
  const num = digitsOnly(phoneNo);
  if (!cc || !num) return null;
  return `+${cc}${num}`;
};

export const normalizePhone = (value) => {
  const digits = digitsOnly(value);
  if (!digits) return null;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (String(value).trim().startsWith("+")) return `+${digits}`;
  return `+${digits}`;
};
