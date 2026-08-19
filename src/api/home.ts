import { getRaw, normalize, postJson } from "./client";
import type {
  HomeDataRawResponse,
  HomeDataResult,
  ServiceDetail,
  ServiceListItem,
} from "@/types/api";

/* -------------------------------------------------------------------------- */
/* HOME DATA */
/* -------------------------------------------------------------------------- */

export async function getHomeData(uid: string) {
  const raw = await postJson<HomeDataRawResponse>("tcapi/s_home_data.php", {
    uid,
  });

  return normalize<HomeDataResult>(
    raw,
    () =>
      raw.ResultData ?? {
        Banner: [],
        Catlist: [],
        Subcat_section: [],
      },
  );
}

/* -------------------------------------------------------------------------- */
/* SERVICE LIST */
/* -------------------------------------------------------------------------- */

interface ServicesResponse {
  result?: string;
  Result?: string;

  responseMsg?: string;
  ResponseMsg?: string;

  services?: ServiceListItem[];
  data?: ServiceListItem[];
}

export async function getServicesBySubCategory(sid: string) {
  const raw = await getRaw<ServicesResponse>(
    `pcapi/get_service_by_name.php?sid=${encodeURIComponent(sid)}`,
  );

  return {
    ok: raw.result === "true" || raw.Result === "true",

    message: raw.responseMsg || raw.ResponseMsg || "",

    data: raw.services ?? raw.data ?? [],
  };
}

/* -------------------------------------------------------------------------- */
/* SERVICE DETAIL */
/* -------------------------------------------------------------------------- */

interface ServiceDetailResponse {
  result?: string;
  Result?: string;

  responseMsg?: string;
  ResponseMsg?: string;

  service?: ServiceDetail;
  services?: ServiceDetail[];

  data?: ServiceDetail;
}

export async function getServiceDetail(id: string) {
  const raw = await postJson<ServiceDetailResponse>("pcapi/get_service_detail.php", {
    id,
  });

  const service = raw.service ?? raw.data ?? (Array.isArray(raw.services) ? raw.services[0] : null);

  return {
    ok: raw.result === "true" || raw.Result === "true",

    message: raw.responseMsg || raw.ResponseMsg || "",

    data: service,
  };
}

/* -------------------------------------------------------------------------- */
/* SEARCH */
/* -------------------------------------------------------------------------- */

interface SearchResponse {
  result?: string;
  Result?: string;

  responseMsg?: string;
  ResponseMsg?: string;

  services?: ServiceListItem[];
  data?: ServiceListItem[];
}

export async function searchServices(uid: string, keyword: string) {
  const raw = await postJson<SearchResponse>("tcapi/s_child_search.php", {
    uid,
    keyword,
  });

  return {
    ok: raw.result === "true" || raw.Result === "true",

    message: raw.responseMsg || raw.ResponseMsg || "",

    data: raw.services ?? raw.data ?? [],
  };
}
