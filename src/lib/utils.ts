import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn() — class name utility for ShadCN components.
 * Combines clsx (conditional classes) with tailwind-merge (deduplicates Tailwind classes).
 * Always use this when combining dynamic or conditional Tailwind class names.
 *
 * Example:
 *   cn("px-4 py-2", isActive && "bg-primary text-primary-foreground", className)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
