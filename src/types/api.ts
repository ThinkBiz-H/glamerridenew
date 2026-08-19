// -----------------------------------------------------------------------------
// Common API Result
// -----------------------------------------------------------------------------

export interface ApiResult<T = unknown> {
  ok: boolean;
  message: string;
  data: T;
}

// -----------------------------------------------------------------------------
// AUTH
// -----------------------------------------------------------------------------

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  refercode?: string;
}

export interface SendOtpRawResponse {
  result?: "true" | "false";
  Result?: "true" | "false";
  responseMsg?: string;
  ResponseMsg?: string;
}

export interface VerifyOtpRawResponse {
  result?: "true" | "false";
  Result?: "true" | "false";
  responseMsg?: string;
  ResponseMsg?: string;

  user?: Partial<AuthUser> & {
    id?: string;
    uid?: string;
  };

  UserLogin?: Partial<AuthUser> & {
    id?: string;
    uid?: string;
  };
}

export interface MobileCheckRawResponse {
  result?: "true" | "false";
  Result?: "true" | "false";
  responseMsg?: string;
  ResponseMsg?: string;
}

export interface RegisterRawResponse {
  result?: "true" | "false";
  Result?: "true" | "false";
  responseMsg?: string;
  ResponseMsg?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  mobile: string;
  password: string;
  refercode?: string;
}

// -----------------------------------------------------------------------------
// HOME
// -----------------------------------------------------------------------------

export interface HomeBanner {
  img: string;
}

export interface HomeCategory {
  cat_id: string;
  title: string;
  img: string;
}

export interface HomeSubcatItem {
  cat_id: string;
  subcat_id: string;
  title: string;
  subtitle: string;
  img: string;
  video?: string;
  total_service?: string;
}

export interface HomeSubcatSection {
  cat_name: string;
  cat_subtitle: string;
  subcat_data: HomeSubcatItem[];
}

export interface HomeDataResult {
  Banner: HomeBanner[];
  Catlist: HomeCategory[];
  Subcat_section: HomeSubcatSection[];
}

export interface HomeDataRawResponse {
  ResponseCode?: string;
  ResponseMsg?: string;
  ResultData?: HomeDataResult;
}

// -----------------------------------------------------------------------------
// SERVICE LIST
// -----------------------------------------------------------------------------

export interface ServiceListItem {
  id: string;

  img: string;
  video?: string;

  title: string;
  subTitle?: string;

  sid: string;
  cid: string;
  mid?: string;

  price: string;
  discount: string;

  ttken: string;
  mqty?: string;

  sdesc: string;

  status: string;
  s_show?: string;
}

// -----------------------------------------------------------------------------
// SERVICE DETAIL
// -----------------------------------------------------------------------------

export interface ServiceDetail extends ServiceListItem {}

// -----------------------------------------------------------------------------
// CART
// -----------------------------------------------------------------------------

export interface CartItemApi {
  id: string;
  product_id: string;
  product_name: string;
  product_price: string;
  product_image: string;
  quantity: number;
}

export interface AddToCartPayload {
  user_id: string;
  product_id: string;
  product_name: string;
  product_price: string;
  product_image: string;
  quantity: number;
}

// -----------------------------------------------------------------------------
// ADDRESS
// -----------------------------------------------------------------------------

export interface AddressApi {
  id?: string;
  uid: string;

  hno?: string;
  landmark?: string;

  address: string;
  city: string;
  pincode: string;

  lat_map?: string;
  long_map?: string;
}

// -----------------------------------------------------------------------------
// BOOKING
// -----------------------------------------------------------------------------

export interface TimeSlotApi {
  time: string;
  available?: boolean;
}

export interface PaymentGatewayApi {
  id: string;
  name: string;
}

export interface CreateBookingPayload {
  child_serviceid: string;
  main_serviceid: string;

  userid: string;

  payment_status: "Cash" | "Online";
  transaction_id: string;

  booking_date_time: string;

  user_address: string;

  booking_status: string;

  user_lat_long: string;

  final_amount: number;
}

export interface BookingApi {
  id: string;

  booking_date_time?: string;

  final_amount?: string;

  booking_status?: string;
}

// -----------------------------------------------------------------------------
// WALLET
// -----------------------------------------------------------------------------

export interface WalletTransactionApi {
  id: string;
  amount: string;
  type?: string;
  date?: string;
  note?: string;
}

export interface WalletReportApi {
  balance?: string;
  transactions?: WalletTransactionApi[];
}

export interface ReferDataApi {
  code?: string;
  total_earned?: string;
  total_referred?: string;
}
