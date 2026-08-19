import axios, { type AxiosInstance } from "axios";
import type { ApiResult } from "@/types/api";

// Single shared Axios instance for the GlamRide PHP backend.
// Mirrors OLD's src/api/api.js baseURL exactly so the same production
// endpoints keep working unmodified.
// export const apiClient: AxiosInstance = axios.create({
//   baseURL: "https://theglamride.com/gram_ride/",
//   headers: { "Content-Type": "application/json" },
// });
export const apiClient = axios.create({
  baseURL: "/glamride/",
});
const JSON_HEADERS = { headers: { "Content-Type": "application/json" } };

/** POST a JSON body to a PHP endpoint. */
export async function postJson<T = unknown>(
  path: string,
  body: Record<string, unknown>,
): Promise<T> {
  const { data } = await apiClient.post<T>(path, body, JSON_HEADERS);
  return data;
}

/** GET with a query string appended directly to the path. */
export async function getRaw<T = unknown>(path: string): Promise<T> {
  const { data } = await apiClient.get<T>(path);
  return data;
}

/** POST a multipart/form-data body (only pcapi/add_to_cart.php needs this). */
export async function postForm<T = unknown>(
  path: string,
  fields: Record<string, string | number>,
): Promise<T> {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, String(value)));
  const { data } = await apiClient.post<T>(path, form);
  return data;
}

/**
 * The backend uses at least four different success/message conventions
 * across endpoints (`Result`/`result`, `ResponseCode`, `ResponseMsg`/
 * `responseMsg`). This normalizes any of them into one shape so callers in
 * src/api/*.ts (and everything above them) only ever deal with
 * `{ ok, message, data }`.
 *
 * `dataSelector` is a zero-arg closure (rather than `(raw) => ...`) so call
 * sites close over their already-concretely-typed `raw` variable instead of
 * a generic type parameter — keeps full property typing on the way in.
 */
export function normalize<TData = unknown>(
  raw: Record<string, unknown>,
  dataSelector?: () => TData,
): ApiResult<TData> {
  const resultFlag = (raw["result"] ?? raw["Result"] ?? raw["ResponseCode"]) as string | undefined;
  const ok = resultFlag === "true" || resultFlag === "200";
  const message = (raw["responseMsg"] ?? raw["ResponseMsg"] ?? raw["message"] ?? "") as string;
  const data = dataSelector ? dataSelector() : (raw as unknown as TData);
  return { ok, message, data };
}

/** Resolve a usable user id from any of the shapes OLD's backend returns. */
export function resolveUserId(user: { id?: string; uid?: string } | null | undefined): string {
  return user?.id || user?.uid || "";
}

/** Extract a friendly error message from a thrown Axios/network error. */
export function apiErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(err)) {
    return (
      (err.response?.data as { message?: string } | undefined)?.message || err.message || fallback
    );
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
