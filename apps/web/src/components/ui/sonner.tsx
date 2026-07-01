"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const toasterStyle = {
  "--normal-bg": "hsl(var(--card))",
  "--normal-text": "hsl(var(--foreground))",
  "--normal-border": "hsl(var(--border))",
  "--normal-bg-hover": "hsl(var(--muted))",
  "--normal-border-hover": "hsl(var(--border))",
  "--border-radius": "var(--radius)",
} as React.CSSProperties

const Toaster = ({ theme = "dark", ...props }: ToasterProps) => {
  return (
    <Sonner
      theme={theme}
      className="toaster group"
      closeButton
      position="top-right"
      icons={{
        success: <CircleCheckIcon className="size-4 text-primary" />,
        info: <InfoIcon className="size-4 text-primary" />,
        warning: <TriangleAlertIcon className="size-4 text-chart-3" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <Loader2Icon className="size-4 animate-spin text-primary" />,
      }}
      style={toasterStyle}
      toastOptions={{
        classNames: {
          toast:
            "cn-toast font-sans shadow-lg ring-1 ring-foreground/10 backdrop-blur-sm",
          title: "text-foreground",
          description: "text-muted-foreground",
          success: "border-primary/35",
          error: "border-destructive/35",
          warning: "border-chart-3/35",
          info: "border-primary/35",
          closeButton:
            "!border-border !bg-card !text-muted-foreground hover:!bg-muted hover:!text-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
