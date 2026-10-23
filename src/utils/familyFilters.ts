import { FamilyFilters } from "@/types/api";

export function countActiveExtendedFilters(filters: FamilyFilters): number {
  let count = 0;
  if (filters.classification && filters.classification !== "all") count++;
  if (filters.housingStatus && filters.housingStatus !== "all") count++;
  if (filters.subCity && filters.subCity.trim()) count++;
  if (filters.familySizeRange && (filters.familySizeRange as string) !== "all") count++;
  if (filters.region && filters.region.trim()) count++;
  return count;
}

export function buildFamilyQueryParams(filters: FamilyFilters): Record<string, any> {
  const params: Record<string, any> = {};
  if (filters.page) params.page = filters.page;
  if (filters.limit) params.limit = filters.limit;
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.registrationStatus && filters.registrationStatus !== ("all" as any)) {
    params.registrationStatus = filters.registrationStatus;
  }
  if (filters.urgencyLevel && filters.urgencyLevel !== "all") {
    params.urgencyLevel = filters.urgencyLevel;
  }
  if (filters.classification && filters.classification !== "all") {
    params.classification = filters.classification;
  }
  if (filters.housingStatus && filters.housingStatus !== "all") {
    params.housingStatus = filters.housingStatus;
  }
  if (filters.subCity?.trim()) {
    params.subCity = filters.subCity.trim();
  }
  if (filters.familySizeRange && (filters.familySizeRange as string) !== "all") {
    params.familySizeRange = filters.familySizeRange;
  }
  return params;
}
