import { useQuery } from "@tanstack/react-query";
import * as bookingApi from "@/api/booking";
import * as paymentApi from "@/api/payment";
import { useApp } from "@/store/app-store";

/** tcapi/s_s_timeslot.php */
export function useTimeSlots(categoryId: string | null) {
  const { user } = useApp();
  const uid = user?.id ?? "";
  const query = useQuery({
    queryKey: ["timeslots", uid, categoryId],
    queryFn: () => bookingApi.getTimeSlots(uid, categoryId as string),
    enabled: Boolean(uid && categoryId),
  });
  return { ...query, slots: query.data?.data ?? [] };
}

/** tcapi/s_paymentgateway.php */
export function usePaymentGateways() {
  const query = useQuery({
    queryKey: ["payment-gateways"],
    queryFn: () => paymentApi.getPaymentGateways(),
  });
  return { ...query, gateways: query.data?.data ?? [] };
}
