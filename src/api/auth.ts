import { normalize, postJson, resolveUserId } from "./client";
import type {
  AuthUser,
  MobileCheckRawResponse,
  RegisterPayload,
  RegisterRawResponse,
  SendOtpRawResponse,
  VerifyOtpRawResponse,
} from "@/types/api";

/** POST pcapi/send_otp_user.php { action: "send_otp" } */
export async function sendOtp(mobile: string) {
  const raw = await postJson<SendOtpRawResponse>("pcapi/send_otp_user.php", {
    action: "send_otp",
    mobile,
  });
  return normalize(raw);
}

/** POST pcapi/send_otp_user.php { action: "verify_otp" } — returns the logged-in user on success. */
export async function verifyOtp(mobile: string, otp: string) {
  const raw = await postJson<VerifyOtpRawResponse>("pcapi/send_otp_user.php", {
    action: "verify_otp",
    mobile,
    otp,
  });
  return normalize(raw, (): AuthUser | null => {
    const u = raw.user || raw.UserLogin;
    if (!u) return null;
    return {
      id: resolveUserId(u),
      name: u.name || "",
      email: u.email || "",
      mobile: u.mobile || mobile,
      refercode: u.refercode,
    };
  });
}

/** POST tcapi/s_mobile_check.php — true means the mobile is FREE to register. */
export async function checkMobile(mobile: string) {
  const raw = await postJson<MobileCheckRawResponse>("tcapi/s_mobile_check.php", {
    mobile,
    ccode: "+91",
  });
  return normalize(raw);
}

/** POST tcapi/s_reg_user.php */
export async function registerUser(payload: RegisterPayload) {
  const raw = await postJson<RegisterRawResponse>("tcapi/s_reg_user.php", {
    name: payload.name,
    email: payload.email,
    mobile: payload.mobile,
    password: payload.password,
    ccode: "+91",
    refercode: payload.refercode ?? "",
    token: "",
  });
  return normalize(raw);
}

/** POST tcapi/s_profile.php — update name/password. */
export async function updateProfile(params: { uid: string; name: string; password?: string }) {
  const raw = await postJson<RegisterRawResponse>("tcapi/s_profile.php", {
    uid: params.uid,
    name: params.name,
    password: params.password ?? "",
  });
  return normalize(raw);
}

/**
 * There is no logout endpoint on the backend (confirmed absent in OLD as
 * well — Profile.jsx there just clears localStorage directly). Kept here,
 * even as a no-op, so every "auth action" the UI calls has a single home in
 * the api/ layer; the actual session clear happens in the app store, which
 * owns the localStorage key it wrote.
 */
export function logout() {
  // Intentionally empty — see comment above.
}
