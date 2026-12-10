// Dữ liệu mẫu (giống Figma) — dùng khi VITE_USE_MOCK=true để chạy giao diện khi backend chưa xong.
import type { Plan, User } from '../../types';

export const users: (User & { password: string })[] = [
  { id: 1, fullName: 'Nguyễn Thảo Linh', email: 'linh.nguyen@example.com', role: 'couple', status: 'active', password: 'linh1234' },
  { id: 2, fullName: 'Trần Hoàng Minh', email: 'minh.tran@example.com', role: 'couple', status: 'active', password: 'minh1234' },
  { id: 4, fullName: 'Phạm Gia Huy', email: 'huy.pham@example.com', role: 'couple', status: 'locked', password: 'huy12345' },
  { id: 5, fullName: 'WedMate Admin', email: 'admin@wedmate.example', role: 'admin', status: 'active', password: 'admin123' },
];

// Kế hoạch cưới theo từng tài khoản (mỗi tài khoản tối đa 1 kế hoạch)
export const plans: Record<number, Plan> = {
  1: {
    id: 1,
    name: 'Đám cưới Linh & Minh',
    brideName: 'Nguyễn Thảo Linh',
    groomName: 'Trần Hoàng Minh',
    weddingDate: '2027-02-20',
    venue: 'The Adora Center, TP. Hồ Chí Minh',
    budget: 300_000_000,
  },
};
