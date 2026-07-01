"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface AdminSelectOption {
  value: string;
  label: string;
}

interface AdminSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: AdminSelectOption[];
  disabled?: boolean;
  "aria-label"?: string;
  id?: string;
  className?: string;
  triggerClassName?: string;
  size?: "sm" | "default";
  placeholder?: string;
}

export function AdminSelect({
  value,
  onValueChange,
  options,
  disabled,
  "aria-label": ariaLabel,
  id,
  className,
  triggerClassName,
  size = "sm",
  placeholder,
}: AdminSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next != null) onValueChange(next);
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        size={size}
        aria-label={ariaLabel}
        className={cn("w-full", triggerClassName, className)}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value === "" ? "__empty" : opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
