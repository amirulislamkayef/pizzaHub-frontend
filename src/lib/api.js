// All application APIs live on the existing Express server.
// Client requests are proxied through /api/proxy so Better Auth cookies on the
// Next.js origin are always sent with same-origin requests in production.
export const API_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

function proxyUrl(path) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/api/proxy${normalized}`;
}

export async function apiFetch(path, options = {}) {
  const res = await fetch(proxyUrl(path), {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || json?.success === false) {
    throw new Error(json?.message || `Request failed (${res.status})`);
  }
  return json?.data;
}

export const api = {
  get: (path) => apiFetch(path),
  post: (path, body) => apiFetch(path, { method: "POST", body: JSON.stringify(body || {}) }),
  put: (path, body) => apiFetch(path, { method: "PUT", body: JSON.stringify(body || {}) }),
  patch: (path, body) => apiFetch(path, { method: "PATCH", body: JSON.stringify(body || {}) }),
  delete: (path) => apiFetch(path, { method: "DELETE" }),
};

export async function uploadImage(file) {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(proxyUrl("/api/upload/image"), {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) throw new Error(json?.message || "Image upload failed");
  return json.data; // { url, displayUrl, deleteUrl }
}

export const formatMoney = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(n) || 0);

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
