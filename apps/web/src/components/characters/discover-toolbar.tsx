"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";

interface DiscoverToolbarProps {
  tags: string[];
  initialSearch?: string;
  initialTag?: string;
  initialSort?: "newest" | "popular" | "trending";
}

export function DiscoverToolbar({
  tags,
  initialSearch = "",
  initialTag = "",
  initialSort = "newest",
}: DiscoverToolbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }
      router.push(`${DISCOVER_HOME}?${params.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      const current = searchParams.get("q") ?? "";
      if (search !== current) {
        updateParams({ q: search.trim() || undefined });
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, searchParams, updateParams]);

  return (
    <div className="mb-6 space-y-4 rounded-xl border border-border/50 bg-card/40 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search characters..."
            className="pl-9"
          />
        </div>
        <Select
          value={initialSort}
          onValueChange={(value) =>
            updateParams({ sort: !value || value === "newest" ? undefined : value })
          }
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="popular">Most popular</SelectItem>
            <SelectItem value="trending">Trending this week</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={!initialTag ? "default" : "outline"}
            className="cursor-pointer capitalize transition-base hover:border-violet-500/40"
            onClick={() => updateParams({ tag: undefined })}
          >
            All
          </Badge>
          {tags.map((tag) => (
            <Badge
              key={tag}
              variant={initialTag === tag ? "default" : "outline"}
              className={cn(
                "cursor-pointer capitalize transition-base hover:border-violet-500/40",
                initialTag === tag && "bg-violet-600/90"
              )}
              onClick={() => updateParams({ tag: initialTag === tag ? undefined : tag })}
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
