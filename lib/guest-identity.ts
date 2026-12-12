/** Identitas yang wajib diisi tamu sebelum memakai fitur. */
export interface GuestIdentity {
  name: string;
  origin: string;
}

export const GUEST_IDENTITY_KEY = "padu.guestIdentity.v1";

/** char_length() di Postgres menghitung code point, bukan unit UTF-16. */
function charLength(value: string): number {
  return Array.from(value).length;
}

export function normalizeGuestIdentity(input: {
  name: string;
  origin: string;
}): GuestIdentity {
  return {
    name: typeof input?.name === "string" ? input.name.trim() : "",
    origin: typeof input?.origin === "string" ? input.origin.trim() : "",
  };
}

/** Aturan sama dengan RPC set_guest_identity; object kosong berarti valid. */
export function validateGuestIdentity(input: {
  name: string;
  origin: string;
}): { name?: string; origin?: string } {
  const { name, origin } = normalizeGuestIdentity(input);
  const errors: { name?: string; origin?: string } = {};

  const nameLength = charLength(name);
  if (nameLength < 2 || nameLength > 80) {
    errors.name = "Nama wajib diisi antara 2 sampai 80 karakter.";
  }

  const originLength = charLength(origin);
  if (originLength < 2 || originLength > 160) {
    errors.origin = "Asal wajib diisi antara 2 sampai 160 karakter.";
  }

  return errors;
}
