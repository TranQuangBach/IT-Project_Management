// Nhà cung cấp — API /api/vendor-categories, /api/vendors
import { USE_MOCK, get, post } from './http';
import { mockVendor as mock } from './mock/store';
import type { Vendor, VendorCategory } from '../types';

export const vendorService = {
  categories: () => (USE_MOCK ? mock.listVendorCategories() : get<VendorCategory[]>('/vendor-categories')),
  list: () => (USE_MOCK ? mock.listVendors() : get<Vendor[]>('/vendors')),
  get: (id: number) => (USE_MOCK ? mock.getVendor(id) : get<Vendor>(`/vendors/${id}`)),
  savedIds: () => (USE_MOCK ? mock.savedVendorIds() : get<number[]>('/vendors/saved')),
  toggleSave: (id: number) =>
    USE_MOCK ? mock.toggleSaveVendor(id) : post<{ saved: boolean }>(`/vendors/${id}/save`).then((r) => r.saved),
};
