// Kiểu dữ liệu dùng chung giữa frontend và API (field camelCase).

export type Role = 'couple' | 'admin'; // couple = Customer (cặp đôi)

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  status: 'active' | 'locked';
}

export interface Plan {
  id: number;
  name: string;
  brideName: string;
  groomName: string;
  weddingDate: string; // yyyy-mm-dd
  venue: string;
  budget: number; // VND
  daysLeft?: number; // server tính: số ngày đếm ngược tới ngày cưới
  progress?: number; // server tính: % công việc đã hoàn thành
}

export type TaskStatus = 'todo' | 'doing' | 'done';
export interface Task {
  id: number;
  title: string;
  category: string;
  dueDate: string; // yyyy-mm-dd
  status: TaskStatus;
}

export interface AuthResult {
  token: string;
  user: User;
}

export type GuestGroup = 'Nhà trai' | 'Nhà gái' | 'Bạn bè';
export type Rsvp = 'pending' | 'confirmed' | 'declined';
export interface Guest {
  id: number;
  fullName: string;
  phone: string;
  group: GuestGroup;
  companions: number;
  rsvp: Rsvp;
  tableId: number | null;
}

export interface Table {
  id: number;
  number: number;
  label: string;
  capacity: number;
}
