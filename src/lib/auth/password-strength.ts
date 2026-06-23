export type PasswordStrengthLevel = "empty" | "weak" | "fair" | "strong";

export interface PasswordChecks {
  minLength: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
}

export function getPasswordChecks(password: string): PasswordChecks {
  return {
    minLength: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
  };
}

export function isPasswordValid(password: string): boolean {
  const checks = getPasswordChecks(password);
  return checks.minLength && checks.hasLetter && checks.hasNumber;
}

export function getPasswordStrength(password: string): PasswordStrengthLevel {
  if (!password) return "empty";
  const checks = getPasswordChecks(password);
  const score = [checks.minLength, checks.hasLetter, checks.hasNumber].filter(Boolean).length;

  if (password.length >= 12 && score === 3) return "strong";
  if (score >= 2 && checks.minLength) return "fair";
  return "weak";
}

export function getPasswordStrengthLabel(level: PasswordStrengthLevel): string {
  switch (level) {
    case "empty":
      return "";
    case "weak":
      return "Too weak";
    case "fair":
      return "Good";
    case "strong":
      return "Strong";
  }
}

export function getPasswordStrengthSegments(level: PasswordStrengthLevel): number {
  switch (level) {
    case "empty":
      return 0;
    case "weak":
      return 1;
    case "fair":
      return 3;
    case "strong":
      return 4;
  }
}
