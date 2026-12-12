// Dữ liệu mẫu (giống Figma) — dùng khi VITE_USE_MOCK=true để chạy giao diện khi backend chưa xong.
import type { User } from '../../types';

export const users: (User & { password: string })[] = [
  { id: 1, fullName: 'Nguyễn Thảo Linh', email: 'linh.nguyen@example.com', role: 'couple', status: 'active', password: 'linh1234' },
  { id: 2, fullName: 'Trần Hoàng Minh', email: 'minh.tran@example.com', role: 'couple', status: 'active', password: 'minh1234' },
  { id: 4, fullName: 'Phạm Gia Huy', email: 'huy.pham@example.com', role: 'couple', status: 'locked', password: 'huy12345' },
  { id: 5, fullName: 'WedMate Admin', email: 'admin@wedmate.example', role: 'admin', status: 'active', password: 'admin123' },
];
