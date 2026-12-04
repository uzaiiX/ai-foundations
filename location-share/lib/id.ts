const ID_PATTERN = /^[a-f0-9]{18}$/;

export function isValidId(id: string): boolean {
  return ID_PATTERN.test(id);
}

export function createId(): string {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
