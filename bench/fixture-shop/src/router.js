// Matches "METHOD /path/:param" patterns.
export function createRouter() {
  const routes = [];
  return {
    add(method, pattern, handler, status = 200) {
      routes.push({ method, parts: pattern.split('/'), handler, status });
    },
    match(method, path) {
      const parts = path.split('/');
      for (const route of routes) {
        if (route.method !== method || route.parts.length !== parts.length) continue;
        const params = {};
        const ok = route.parts.every((part, i) => {
          if (!part.startsWith(':')) return part === parts[i];
          params[part.slice(1)] = decodeURIComponent(parts[i]);
          return true;
        });
        if (ok) return { handler: route.handler, status: route.status, params };
      }
      return null;
    },
  };
}
