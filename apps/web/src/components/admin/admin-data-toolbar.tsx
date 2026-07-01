"use client";

import { Input } from "@/components/ui/input";
import { AdminSelect } from "@/components/admin/admin-select";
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
          <AdminSelect
            key={filter.id}
            value={filter.value}
            onValueChange={filter.onChange}
            options={filter.options}
            aria-label={filter.label}
            size="default"
            triggerClassName="min-w-[8rem]"
          />
        ))}
        {sort ? (
          <AdminSelect
            value={sort.value}
            onValueChange={sort.onChange}
            options={sort.options}
            aria-label={sort.label}
            size="default"
            triggerClassName="min-w-[8rem]"
          />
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
