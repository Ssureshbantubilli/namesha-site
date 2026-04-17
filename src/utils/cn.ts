// Tiny className joiner — avoids pulling in clsx/classnames.
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
