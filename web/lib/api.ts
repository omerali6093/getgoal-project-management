const URL = process.env.NEXT_PUBLIC_API_URL;
let token = "";
export type User = { id: string; name: string; role: "MANAGER" | "EMPLOYEE" };

// The lock stops two tabs from reusing one refresh token, which ends every session
export const restore = async (): Promise<User> => await navigator.locks.request("refresh", async () => {
  const res = await fetch(`${URL}/auth/refresh`, { method: "POST", credentials: "include" });
  if (!res.ok) { location.assign("/login"); throw new Error("Sign in again"); }
  const { data } = await res.json();
  token = data.accessToken;
  return data.user as User;
});

export async function api<T>(path: string, body?: unknown, method = body ? "POST" : "GET"): Promise<T> {
  const send = () => fetch(URL + path, { method, credentials: "include", body: body ? JSON.stringify(body) : undefined,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } });
  let res = await send();
  if (res.status === 401) { await restore(); res = await send(); }
  const json = await res.json();
  if (!res.ok) throw new Error(json.error);
  return json.data;
}
