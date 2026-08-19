import { useQuery } from "@tanstack/react-query";
import * as homeApi from "@/api/home";
import * as searchApi from "@/api/search";
import {
  toUiCategory,
  toUiServiceFromListItem,
  toUiServiceFromSubcatItem,
  type UiCategory,
  type UiService,
} from "@/data/catalog";
import { useApp } from "@/store/app-store";

/* -------------------------------- Home -------------------------------- */

export function useHomeData() {
  const uid = "1";

  const query = useQuery({
    queryKey: ["home-data", uid],
    queryFn: () => homeApi.getHomeData(uid),
  });

  const result = query.data?.data;

  const categories: UiCategory[] = (result?.Catlist ?? []).map(toUiCategory);

  const banners = result?.Banner ?? [];

  const sections = (result?.Subcat_section ?? []).map((section) => ({
    title: section.cat_name,

    categoryId: String(section.cat_id),

    items: (section.subcat_data ?? []).map((item) =>
      toUiServiceFromSubcatItem(item, String(item.subcat_id)),
    ),
  }));

  return {
    ...query,
    categories,
    banners,
    sections,
  };
}

/* ---------------------- Services of SubCategory ---------------------- */

export function useServicesByCategory(categoryId?: string) {
  const query = useQuery({
    queryKey: ["services-by-category", categoryId],
    queryFn: () => homeApi.getServicesBySubCategory(categoryId!),
    enabled: !!categoryId,
  });

  const services: UiService[] = (query.data?.data ?? []).map((item) =>
    toUiServiceFromListItem(item, categoryId ?? ""),
  );

  return {
    ...query,
    services,
  };
}

/* ------------------------- Service Detail ------------------------- */

export function useServiceDetail(id?: string) {
  const query = useQuery({
    queryKey: ["service-detail", id],
    queryFn: () => homeApi.getServiceDetail(id!),
    enabled: !!id,
  });

  const service = query.data?.data ? toUiServiceFromListItem(query.data.data, "") : null;

  return {
    ...query,
    service,
  };
}

/* ---------------------------- Search ---------------------------- */

export function useServiceSearch(keyword: string) {
  const { user } = useApp();
  const uid = user?.id ?? "";

  const query = useQuery({
    queryKey: ["search", uid, keyword],
    queryFn: () => searchApi.searchServices(uid, keyword),
    enabled: keyword.trim().length > 0,
  });

  const results: UiService[] = (query.data?.data ?? []).map((item) =>
    toUiServiceFromListItem(item, ""),
  );

  return {
    ...query,
    results,
  };
}
