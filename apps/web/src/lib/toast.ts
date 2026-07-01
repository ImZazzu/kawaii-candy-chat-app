import { toast as sonner } from "sonner";

export const toast = {
  success(message: string, description?: string) {
    sonner.success(message, description ? { description } : undefined);
  },
  error(message: string, description?: string) {
    sonner.error(message, description ? { description } : undefined);
  },
};

export function toastApiError(err: unknown, fallback = "Something went wrong") {
  toast.error(err instanceof Error ? err.message : fallback);
}
