import { getRaw, postForm } from "./client";
import type { AddToCartPayload, CartItemApi } from "@/types/api";

/** GET pcapi/get_cart.php?user_id= */
export async function getCart(userId: string) {
  const raw = await getRaw<{ cart?: CartItemApi[] } | CartItemApi[]>(
    `pcapi/get_cart.php?user_id=${encodeURIComponent(userId)}`,
  );
  const items = Array.isArray(raw) ? raw : (raw.cart ?? []);
  return { ok: true, message: "", data: items };
}

/**
 * POST pcapi/add_to_cart.php (multipart/form-data).
 * quantity: 0 removes the line — this is the backend's only mutation
 * endpoint for the cart, so add/update/remove all funnel through here.
 */
export async function upsertCartItem(payload: AddToCartPayload) {
  const raw = await postForm<{
    Result?: string;
    result?: string;
    ResponseMsg?: string;
    responseMsg?: string;
  }>("pcapi/add_to_cart.php", payload);
  const ok = raw.Result === "true" || raw.result === "true";
  return { ok, message: raw.ResponseMsg || raw.responseMsg || "", data: raw };
}

type CartItemIdentity = {
  user_id: string;
  product_id: string;
  product_name: string;
  product_price: string;
  product_image: string;
};

export async function removeCartItem(payload: CartItemIdentity) {
  return upsertCartItem({ ...payload, quantity: 0 });
}
