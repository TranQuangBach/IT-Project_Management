// Dữ liệu mẫu (giống Figma) — dùng khi VITE_USE_MOCK=true để chạy giao diện khi backend chưa xong.
import type { Guest, Plan, Table, Task, User } from '../../types';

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

const taskSeeds: [string, string, string, Task['status']][] = [
  ['Chốt thực đơn tiệc cưới', 'Nhà hàng', '2026-11-28', 'doing'],
  ['Gửi thiệp mời đợt 1', 'Khách mời', '2026-11-30', 'todo'],
  ['Thử váy cưới lần 2', 'Trang phục', '2026-12-02', 'todo'],
  ['Xác nhận concept trang trí', 'Trang trí', '2026-12-04', 'doing'],
  ['Đặt lịch makeup cô dâu', 'Làm đẹp', '2026-12-06', 'doing'],
  ['Lên kịch bản lễ thành hôn', 'Nghi lễ', '2026-12-10', 'todo'],
  ['Chụp ảnh cưới ngoại cảnh', 'Chụp ảnh', '2026-11-20', 'done'],
  ['Đặt cọc nhà hàng', 'Nhà hàng', '2026-11-15', 'done'],
  ['Chọn ban nhạc tiệc', 'Âm thanh', '2026-12-12', 'doing'],
  ['Đặt hoa cầm tay', 'Trang trí', '2026-12-15', 'doing'],
  ['Mua nhẫn cưới', 'Trang phục', '2026-12-18', 'doing'],
  ['In thiệp cưới', 'Khách mời', '2026-12-20', 'doing'],
  ['Đặt xe hoa', 'Khác', '2027-01-05', 'todo'],
];
// Công việc của kế hoạch mẫu (planId = 1)
export const tasks: (Task & { planId: number })[] = taskSeeds.map(([title, category, dueDate, status], i) => ({
  id: i + 1, planId: 1, title, category, dueDate, status,
}));
// thêm các việc "đã hoàn thành" cho đủ 28/40 như thiết kế
const doneTitles = [
  'Chọn ngày cưới', 'Lập danh sách khách mời', 'Khảo sát nhà hàng', 'Chọn studio ảnh', 'Chọn váy cưới',
  'Đặt vest chú rể', 'Thiết kế thiệp', 'Chọn concept tiệc', 'Gặp bên trang trí', 'Đặt lịch thử món',
  'Xin lịch nghỉ phép', 'Chọn MC', 'Mua quà cảm ơn', 'Tạo nhóm chat gia đình', 'Thống nhất ngân sách',
  'Chọn bài hát lễ', 'Đặt phòng khách sạn', 'Chọn phù dâu phù rể', 'Chụp ảnh concept studio', 'Chọn mâm quả',
  'Làm visa trăng mật', 'Đặt tour trăng mật', 'Khám sức khỏe tiền hôn nhân', 'Đăng ký kết hôn', 'Chọn khay tráp', 'Chọn áo dài',
];
doneTitles.forEach((t, i) =>
  tasks.push({ id: 100 + i, planId: 1, title: t, category: 'Khác', dueDate: '2026-10-' + String(1 + i).padStart(2, '0'), status: 'done' }),
);
tasks.push({ id: 200, planId: 1, title: 'Chuẩn bị phong bì mừng', category: 'Khác', dueDate: '2027-02-10', status: 'todo' });

const guestSeeds: [string, string, Guest['group'], number, Guest['rsvp']][] = [
  ['Nguyễn Văn An', '0901 234 567', 'Nhà trai', 1, 'confirmed'],
  ['Trần Thị Hương', '0912 345 678', 'Nhà gái', 2, 'confirmed'],
  ['Lê Hoàng Nam', '0933 456 789', 'Bạn bè', 0, 'pending'],
  ['Phạm Ngọc Mai', '0904 567 890', 'Bạn bè', 1, 'confirmed'],
  ['Vũ Đức Thành', '0985 678 901', 'Nhà trai', 0, 'pending'],
  ['Đặng Thu Hà', '0916 789 012', 'Nhà gái', 1, 'declined'],
  ['Bùi Minh Khôi', '0907 890 123', 'Bạn bè', 1, 'confirmed'],
  ['Nguyễn Thị Lan', '0938 111 222', 'Nhà trai', 1, 'confirmed'],
  ['Lê Quốc Bảo', '0977 333 444', 'Nhà trai', 0, 'confirmed'],
];
export const guests: Guest[] = guestSeeds.map(([fullName, phone, group, companions, rsvp], i) => ({
  id: i + 1, fullName, phone, group, companions, rsvp, tableId: null,
}));
guests[0].tableId = 1; guests[1].tableId = 1; guests[7].tableId = 1; guests[8].tableId = 1;

// Sinh thêm khách cho đủ 240 lời mời như thiết kế (168 xác nhận · 60 chờ · 12 từ chối)
{
  const ho = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô'];
  const dem = ['Văn', 'Thị', 'Minh', 'Ngọc', 'Gia', 'Thanh', 'Quốc', 'Thu', 'Hữu', 'Bảo'];
  const ten = ['Anh', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hải', 'Khánh', 'Linh', 'My', 'Nhi', 'Phúc', 'Quân', 'Sơn', 'Trang', 'Uyên', 'Vy', 'Yến', 'Tâm'];
  const groups: Guest['group'][] = ['Nhà trai', 'Nhà gái', 'Bạn bè'];
  const counts = { confirmed: 168, pending: 60, declined: 12 };
  guests.forEach((g) => counts[g.rsvp]--);
  const queue: Guest['rsvp'][] = [
    ...Array(counts.confirmed).fill('confirmed'),
    ...Array(counts.pending).fill('pending'),
    ...Array(counts.declined).fill('declined'),
  ];
  queue.forEach((rsvp, i) => {
    const id = guests.length + 1;
    guests.push({
      id,
      fullName: `${ho[i % ho.length]} ${dem[(i * 3) % dem.length]} ${ten[(i * 7) % ten.length]}`,
      phone: `09${String(10 + (i % 89)).padStart(2, '0')} ${String(100 + i).slice(-3)} ${String(400 + i * 7).slice(-3)}`,
      group: groups[i % 3],
      companions: 0,
      rsvp,
      tableId: null,
    });
  });
  // Xếp khách đã xác nhận vào bàn 2–15 (mỗi bàn 10 chỗ)
  let table = 2, seats = 0;
  for (const g of guests) {
    if (g.rsvp !== 'confirmed' || g.tableId) continue;
    if (table > 15) break;
    g.tableId = table;
    seats += 1 + g.companions;
    if (seats >= 10) { table++; seats = 0; }
  }
}

export const tables: Table[] = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1, number: i + 1, label: i === 0 ? 'Gia đình nhà trai' : i === 1 ? 'Gia đình nhà gái' : '', capacity: 10,
}));

