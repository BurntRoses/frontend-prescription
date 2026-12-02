import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Standard shadcn utility; the current upstream imports the equivalent `cn` package.
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
