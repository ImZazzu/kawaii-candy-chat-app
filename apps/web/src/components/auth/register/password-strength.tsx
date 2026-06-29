import { getPasswordStrength, getPasswordStrengthLabel, getPasswordStrengthSegments } from "@kawaii/core/auth/password-strength";
import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const level = getPasswordStrength(password);
  const label = getPasswordStrengthLabel(level);
  const segments = getPasswordStrengthSegments(level);

  if (!password) return null;

  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              index < segments
                ? level === "weak"
                  ? "bg-red-400"
                  : level === "fair"
                    ? "bg-yellow-400"
                    : "bg-green-400"
                : "bg-muted"
            )}
          />
        ))}
      </div>
      <p
        className={cn(
          "text-xs",
          level === "weak" ? "text-red-400" : level === "fair" ? "text-yellow-300" : "text-green-400"
        )}
      >
        {label}
      </p>
    </div>
  );
}
