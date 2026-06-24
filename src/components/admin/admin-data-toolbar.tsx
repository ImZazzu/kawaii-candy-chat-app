"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export interface ToolbarFilter {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

interface AdminDataToolbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ToolbarFilter[];
  sort?: ToolbarFilter;
  total?: number;
  children?: React.ReactNode;
}

export function AdminDataToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  filters = [],
  sort,
  total,
  children,
}: AdminDataToolbarProps) {
  return (
    <div className="mb-4 flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {onSearchChange !== undefined ? (
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-9"
            />
          </div>
        ) : null}
        {filters.map((filter) => (
          <select
            key={filter.id}
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
            aria-label={filter.label}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}
        {sort ? (
          <select
            value={sort.value}
            onChange={(e) => sort.onChange(e.target.value)}
            aria-label={sort.label}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            {sort.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : null}
        {children}
      </div>
      {total !== undefined ? (
        <p className="text-sm text-muted-foreground">
          {total} result{total === 1 ? "" : "s"}
        </p>
      ) : null}
    </div>
  );
}
