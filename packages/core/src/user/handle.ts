const RESERVED_HANDLES = new Set([
  "admin",
  "api",
  "login",
  "register",
  "settings",
  "profile",
  "bots",
  "chat",
  "dashboard",
  "billing",
  "discover",
  "help",
  "support",
  "kawaiicandy",
]);

const HANDLE_PATTERN = /^[a-z][a-z0-9_]{2,29}$/;

export function normalizeHandle(raw: string): string {
  return raw.trim().replace(/^@+/, "").toLowerCase();
}

export function isValidHandle(handle: string): boolean {
  return HANDLE_PATTERN.test(handle) && !RESERVED_HANDLES.has(handle);
}

export function getHandleValidationError(handle: string): string | null {
  const normalized = normalizeHandle(handle);
  if (!normalized) return "Handle is required";
  if (normalized.length < 3) return "Handle must be at least 3 characters";
  if (normalized.length > 30) return "Handle must be 30 characters or fewer";
  if (!/^[a-z]/.test(normalized)) return "Handle must start with a letter";
  if (!/^[a-z0-9_]+$/.test(normalized)) {
    return "Use only lowercase letters, numbers, and underscores";
  }
  if (RESERVED_HANDLES.has(normalized)) return "This handle is not available";
  return null;
}

export function getProfilePath(handle: string): string {
  const normalized = normalizeHandle(handle);
  return `/profile/@${normalized}`;
}

export function parseProfileHandleParam(param: string): string {
  return normalizeHandle(decodeURIComponent(param));
}
