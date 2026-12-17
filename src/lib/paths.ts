// Astro supplies BASE_URL for both domain-root and project-subpath deployments.
const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
export function sitePath(path: string): string {
  const rooted = '/' + path.replace(/^\/+/, '');
  if (!base || rooted === base || rooted.startsWith(base + '/')) return rooted;
  return base + rooted;
}
