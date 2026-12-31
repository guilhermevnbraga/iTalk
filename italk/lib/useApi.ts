import { useCallback } from "react";
import { useSession } from "next-auth/react";

export default function useApi() {
  const { data: session } = useSession();
  const token = session?.user?.token;

  const request = useCallback(
    (path: string, init: RequestInit = {}) =>
      fetch(`${process.env.NEXT_PUBLIC_DB_URL}${path}`, {
        ...init,
        headers: { ...init.headers, Authorization: `Bearer ${token}` },
      }),
    [token]
  );

  return { ready: Boolean(token), request };
}
