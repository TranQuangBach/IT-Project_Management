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

export interface VendorCategory {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

export interface Vendor {
  id: number;
  name: string;
  categoryId: number;
  district: string;
  priceRange: string;
  minPrice?: number | null; // server tự tách từ priceRange để lọc theo giá
  maxPrice?: number | null;
  phone: string;
  email: string;
  address: string;
  description: string;
  visible: boolean;
  image?: string;
  packages?: { name: string; price: string }[];
}

export interface BudgetCategory {
  id: number;
  name: string;
  planned: number; // dự toán riêng của danh mục (0 = chưa đặt)
}

export interface Expense {
  id: number;
  name: string;
  categoryId: number;
  date: string;
  amount: number;
  note?: string;
}

export interface ChatMessage {
  id: number | string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: number;
  title: string;
  subtitle?: string;
  updatedAt: string;
}
