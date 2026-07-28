import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind classes with conflict resolution (design-system.md §2). */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
