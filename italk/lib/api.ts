export function api(path: string, token: string) {
  return fetch(`${process.env.NEXT_PUBLIC_DB_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
}
