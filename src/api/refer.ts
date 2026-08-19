import { postJson } from "./client";
import type { ReferDataApi } from "@/types/api";

/** POST tcapi/getdata.php { uid } — referral code + stats. */
export async function getReferData(uid: string) {
  const raw = await postJson<ReferDataApi>("tcapi/getdata.php", { uid });
  return { ok: true, message: "", data: raw };
}
