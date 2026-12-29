export function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function navigate(to: string) {
  const url = new URL(to, window.location.origin);
  const next = `${normalizePath(url.pathname)}${url.search}${url.hash}`;
  const current = `${normalizePath(window.location.pathname)}${window.location.search}${window.location.hash}`;
  if (next === current) return;
  window.history.pushState({}, '', next);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
