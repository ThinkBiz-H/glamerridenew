import { postJson } from "./client";
import type { BookingApi, CreateBookingPayload, TimeSlotApi } from "@/types/api";

/** POST tcapi/s_s_timeslot.php */
export async function getTimeSlots(uid: string, cid: string) {
  const raw = await postJson<{ Result?: string; data?: TimeSlotApi[] | string[] }>(
    "tcapi/s_s_timeslot.php",
    { uid, cid },
  );
  const rawList = raw.data ?? [];
  const slots: TimeSlotApi[] = rawList.map((s) =>
    typeof s === "string" ? { time: s, available: true } : s,
  );
  return { ok: true, message: "", data: slots };
}

/** POST pcapi/add_booking.php — the real booking-creation call. */
export async function createBooking(payload: CreateBookingPayload) {
  const raw = await postJson<{
    Result?: string;
    result?: string;
    ResponseMsg?: string;
    responseMsg?: string;
    data?: BookingApi;
  }>("pcapi/add_booking.php", payload);
  const ok = raw.Result === "true" || raw.result === "true";
  return { ok, message: raw.ResponseMsg || raw.responseMsg || "", data: raw.data ?? null };
}

/** POST pcapi/get_booking.php { userid } — full booking history. */
export async function getBookings(userId: string) {
  const raw = await postJson<{ Result?: string; data?: BookingApi[] }>("pcapi/get_booking.php", {
    userid: userId,
  });
  return { ok: true, message: "", data: raw.data ?? [] };
}

/**
 * The backend has no by-id booking endpoint (confirmed absent in OLD too).
 * Booking detail/tracking is derived client-side by filtering the full
 * history list returned by getBookings().
 */
export async function getBookingById(userId: string, bookingId: string) {
  const { data } = await getBookings(userId);
  return data.find((b) => String(b.id) === String(bookingId)) ?? null;
}
