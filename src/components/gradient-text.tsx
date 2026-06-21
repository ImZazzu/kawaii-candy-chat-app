import { cn } from "@/lib/utils";

interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3" | "span" | "p";
}

export function GradientText({ children, className, as: Component = "span" }: GradientTextProps) {
  return <Component className={cn("text-gradient", className)}>{children}</Component>;
}
