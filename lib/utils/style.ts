/**
 * Utility: cn (Class Name Combiner)
 *
 * A helper function to conditionally combine and merge Tailwind CSS class names.
 * It uses:
 * - `clsx` for conditional class logic (e.g. cn("p-4", isActive && "bg-green-500"))
 * - `tailwind-merge` to intelligently remove conflicting Tailwind classes
 *   (e.g. "p-2 p-4" → "p-4")
 *
 * Example:
 * ```tsx
 * <div className={cn("p-2", isActive && "bg-blue-500", "text-sm")} />
 * ```
 *
 * Result: "p-2 bg-blue-500 text-sm"
 *
 * This keeps your component className logic clean, dynamic, and conflict-free.
 */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
