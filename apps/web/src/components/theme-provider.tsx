"use client";

import * as React from "react";
import { TooltipProvider } from "@/components/ui/tooltip";

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  return <TooltipProvider>{children}</TooltipProvider>;
}
