/**
 * An address as the check-your-email and reset pages show it: its first character, `***`, then the
 * domain.
 */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  return at < 1 ? email : `${email[0]}***${email.slice(at)}`;
}
