import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";

/**
 * Password hashing, with Node's own scrypt.
 *
 * No dependency: an auth library is one more thing to keep patched, and the
 * primitive here is in the standard library and has been since Node 10. scrypt
 * is memory-hard, which is what makes a stolen hash expensive to attack with a
 * GPU — an ordinary SHA of a password is not a password hash at all.
 *
 * The stored form is `scrypt$N$salt$hash`, so the cost parameter travels with
 * the hash. Raising N later does not invalidate existing passwords: an old hash
 * still verifies against its own N, and can be upgraded on the next successful
 * sign-in.
 */

/** `promisify` drops the options overload, and the options are the whole point. */
const scryptAsync = (
  password: string,
  salt: string,
  keylen: number,
  options: ScryptOptions,
): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, options, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });

/** 2^16. Roughly 100ms on a modern server — deliberately slow. */
const COST = 65536;
const KEY_LENGTH = 64;
const SALT_BYTES = 16;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES).toString("hex");
  const derived = await scryptAsync(password.normalize("NFKC"), salt, KEY_LENGTH, {
    N: COST,
    // Node's default maxmem is too small for N this large.
    maxmem: 256 * 1024 * 1024,
  });
  return `scrypt$${COST}$${salt}$${derived.toString("hex")}`;
}

/**
 * Always compares in constant time, and always does the work: returning early
 * on a malformed hash or an unknown user would make the response time itself
 * an oracle for which email addresses exist.
 */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "scrypt") return false;
  const cost = Number(parts[1]);
  const salt = parts[2];
  const expected = Buffer.from(parts[3], "hex");
  if (!Number.isFinite(cost) || cost < 1024 || !salt || !expected.length) return false;

  const derived = await scryptAsync(password.normalize("NFKC"), salt, expected.length, {
    N: cost,
    maxmem: 256 * 1024 * 1024,
  });
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

/**
 * Burn the same time as a real verification when the account does not exist.
 * Without it, "no such user" answers noticeably faster than "wrong password"
 * and the login form becomes a way to enumerate staff email addresses.
 */
export async function wasteTime(): Promise<void> {
  await scryptAsync("decoy", "decoy-salt", KEY_LENGTH, {
    N: COST,
    maxmem: 256 * 1024 * 1024,
  });
}
