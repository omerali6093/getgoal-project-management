const configuredUrl = process.env.NEXT_PUBLIC_API_URL;
const apiBaseUrl =
  configuredUrl ??
  (process.env.NODE_ENV === "development"
    ? "http://localhost:4000/api"
    : "");

export function apiUrl() {
  if (!apiBaseUrl)
    throw new Error(
      "Set NEXT_PUBLIC_API_URL to the API base URL before building the web app"
    );
  return apiBaseUrl.replace(/\/+$/, "");
}

export type User = { id: string; name: string; email: string };

export async function restore(): Promise<User | null> {
  return navigator.locks.request("refresh", async () => {
    const res = await fetch(`${apiUrl()}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (res.status === 401) return null;
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Unable to restore your session");
    return body.data.user as User;
  });
}
