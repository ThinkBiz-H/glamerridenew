import { postJson } from "./client";
import type { AddressApi } from "@/types/api";

/** POST tcapi/s_address_list.php */
export async function getAddressList(uid: string) {
  const raw = await postJson<{ Result?: string; data?: AddressApi[]; AddressData?: AddressApi[] }>(
    "tcapi/s_address_list.php",
    { uid },
  );
  const list = raw.data ?? raw.AddressData ?? [];
  return { ok: true, message: "", data: list };
}

/** POST tcapi/s_address_user.php — creates or updates depending on whether `id` is present. */
export async function saveAddress(payload: AddressApi) {
  const raw = await postJson<{
    Result?: string;
    result?: string;
    ResponseMsg?: string;
    responseMsg?: string;
    data?: AddressApi;
  }>("tcapi/s_address_user.php", payload);
  const ok = raw.Result === "true" || raw.result === "true";
  return { ok, message: raw.ResponseMsg || raw.responseMsg || "", data: raw.data ?? null };
}
