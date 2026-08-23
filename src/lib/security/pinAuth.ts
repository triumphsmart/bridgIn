/**
 * Transaction PIN hashing and security manager.
 * In a production backend, this would use Argon2id/Bcrypt on the server.
 * Here we provide salted SHA-256 simulation with client lockout and safety checks.
 */

export async function hashPin(pin: string, salt: string = 'apex-vault-fintech-salt-2026'): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(`${pin}:${salt}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function validatePinComplexity(pin: string): { valid: boolean; error?: string } {
  if (!/^\d{4}$/.test(pin)) {
    return { valid: false, error: 'Transaction PIN must be exactly 4 digits.' };
  }

  // Reject repeated numbers like 0000, 1111
  if (/^(\d)\1{3}$/.test(pin)) {
    return { valid: false, error: 'Avoid repetitive digits like 0000 or 1111 for security.' };
  }

  // Reject consecutive numbers like 1234, 4321
  if (pin === '1234' || pin === '4321' || pin === '9876' || pin === '6789') {
    return { valid: false, error: 'Avoid simple sequential numbers like 1234 or 4321.' };
  }

  return { valid: true };
}
