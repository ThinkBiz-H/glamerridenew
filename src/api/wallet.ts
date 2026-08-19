import { postJson } from "./client";
import type { WalletReportApi } from "@/types/api";

/** POST tcapi/s_wallet_report.php */
export async function getWalletReport(uid: string) {
  const raw = await postJson<WalletReportApi>("tcapi/s_wallet_report.php", { uid });
  return {
    ok: true,
    message: "",
    data: { balance: raw.balance ?? "0", transactions: raw.transactions ?? [] },
  };
}
