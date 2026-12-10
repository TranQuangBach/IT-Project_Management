// Kiểu dữ liệu dùng chung giữa frontend và API (field camelCase).

export type Role = 'couple' | 'admin'; // couple = Customer (cặp đôi)

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  status: 'active' | 'locked';
}

export interface AuthResult {
  token: string;
  user: User;
}
