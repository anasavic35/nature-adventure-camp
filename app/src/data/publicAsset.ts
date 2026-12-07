/** Prefix a file from `public/` so it works on GitHub Pages subpaths. */
export function publicAsset(path: string): string {
  const base = process.env.PUBLIC_URL || "";
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}
