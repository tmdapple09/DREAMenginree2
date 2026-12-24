export function unknownHandler() {
  return (x: Record<string, unknown>) => (x?.$ as { url?: string } | undefined)?.url;
}
