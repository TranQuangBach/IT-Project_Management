// Khách mời & bàn tiệc — API /api/guests, /api/tables
import { USE_MOCK, del, get, post, put } from './http';
import { mockGuest as mock } from './mock/store';
import type { Guest, Table } from '../types';

export const guestService = {
  list: () => (USE_MOCK ? mock.listGuests() : get<Guest[]>('/guests')),
  create: (g: Omit<Guest, 'id' | 'tableId'>) => (USE_MOCK ? mock.createGuest(g) : post<Guest>('/guests', g)),
  update: (id: number, g: Partial<Guest>) => (USE_MOCK ? mock.updateGuest(id, g) : put<Guest>(`/guests/${id}`, g)),
  remove: (id: number) => (USE_MOCK ? mock.deleteGuest(id) : del<void>(`/guests/${id}`)),
  importMany: (rows: Omit<Guest, 'id' | 'tableId'>[]) =>
    USE_MOCK ? mock.importGuests(rows) : post<{ count: number; skipped: number }>('/guests/import', { guests: rows }),
};

export const tableService = {
  list: () => (USE_MOCK ? mock.listTables() : get<Table[]>('/tables')),
  create: (t: Omit<Table, 'id'>) => (USE_MOCK ? mock.createTable(t) : post<Table>('/tables', t)),
  remove: (id: number) => (USE_MOCK ? mock.deleteTable(id) : del<void>(`/tables/${id}`)),
};
