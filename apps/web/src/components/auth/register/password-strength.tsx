import {
  getPasswordStrength,
  getPasswordStrengthLabel,
  getPasswordStrengthSegments,
} from "@kawaii/core/auth/password-strength";
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const level = getPasswordStrength(password);
  const label = getPasswordStrengthLabel(level);
  const segments = getPasswordStrengthSegments(level);

  if (!password) return null;

  const progressValue = (segments / 4) * 100;

  return (
    <div className="space-y-2">
      <Progress value={progressValue} className="w-full gap-0">
        <ProgressTrack>
          <ProgressIndicator
            className={cn(
              level === "weak" && "bg-red-400",
              level === "fair" && "bg-yellow-400",
              (level === "strong") && "bg-green-400"
            )}
          />
        </ProgressTrack>
      </Progress>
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
