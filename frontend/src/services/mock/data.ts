// Dữ liệu mẫu (giống Figma) — dùng khi VITE_USE_MOCK=true để chạy giao diện khi backend chưa xong.
import type { BudgetCategory, ChatMessage, Conversation, Expense, Guest, Plan, Table, Task, User, Vendor, VendorCategory } from '../../types';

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

export const vendorCategories: VendorCategory[] = [
  { id: 1, name: 'Nhà hàng', description: 'Sảnh tiệc & thực đơn', active: true },
  { id: 2, name: 'Chụp ảnh', description: 'Ảnh cưới & phóng sự ngày cưới', active: true },
  { id: 3, name: 'Trang trí', description: 'Thiết kế không gian tiệc', active: true },
  { id: 4, name: 'Váy cưới', description: 'Trang phục cô dâu & chú rể', active: true },
  { id: 5, name: 'Makeup', description: 'Trang điểm & làm tóc', active: true },
  { id: 6, name: 'Hoa', description: 'Hoa cưới & hoa trang trí', active: true },
  { id: 7, name: 'Âm thanh', description: 'Âm thanh & ánh sáng', active: true },
];

const adoraPackages = [
  { name: 'Tiệc cưới tiêu chuẩn', price: '4.500.000 ₫ / bàn' },
  { name: 'Tiệc cưới cao cấp', price: '6.500.000 ₫ / bàn' },
  { name: 'Tiệc cưới trọn gói', price: '8.500.000 ₫ / bàn' },
];

export const vendors: Vendor[] = [
  { id: 1, name: 'The Adora Center', categoryId: 1, district: 'Tân Bình', priceRange: '4,5 – 8,5 triệu ₫ / bàn', phone: '028 3949 3388', email: 'hello@adora.example', address: '431 Hoàng Văn Thụ, phường 4, quận Tân Bình, TP. Hồ Chí Minh', description: 'Sảnh tiệc thanh lịch với gam màu ấm, hệ thống ánh sáng hiện đại và đội ngũ phục vụ chu đáo cho những buổi tiệc từ 20 đến 80 bàn.', visible: true, image: '/images/vendor-adora.jpg', packages: adoraPackages },
  { id: 2, name: 'Lumière Studio', categoryId: 2, district: 'Quận 3', priceRange: '12 – 35 triệu ₫ / gói', phone: '0903 123 456', email: 'hi@lumiere.example', address: '12 Võ Văn Tần, Quận 3, TP. Hồ Chí Minh', description: 'Studio ảnh cưới phong cách điện ảnh, nhẹ nhàng và tự nhiên.', visible: true, image: '/images/vendor-lumiere.jpg', packages: [{ name: 'Gói studio', price: '12.000.000 ₫' }, { name: 'Gói ngoại cảnh', price: '22.000.000 ₫' }, { name: 'Gói trọn ngày cưới', price: '35.000.000 ₫' }] },
  { id: 3, name: 'Mộc Wedding', categoryId: 3, district: 'Bình Thạnh', priceRange: '20 – 60 triệu ₫ / gói', phone: '0908 222 333', email: 'moc@wedding.example', address: '88 Điện Biên Phủ, Bình Thạnh, TP. Hồ Chí Minh', description: 'Trang trí tiệc cưới tối giản, mộc mạc với hoa tươi theo mùa.', visible: true, image: '/images/vendor-moc.jpg' },
  { id: 4, name: 'Dear Bride Bridal', categoryId: 4, district: 'Quận 1', priceRange: '5 – 25 triệu ₫ / bộ', phone: '0909 444 555', email: 'dear@bride.example', address: '25 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh', description: 'Váy cưới thiết kế và cho thuê, may đo theo số đo cô dâu.', visible: true, image: '/images/vendor-dearbride.jpg' },
  { id: 5, name: 'The Adora Premium', categoryId: 1, district: 'Phú Nhuận', priceRange: '5 – 9 triệu ₫ / bàn', phone: '028 3844 5566', email: 'premium@adora.example', address: '21 Phan Đình Phùng, Phú Nhuận, TP. Hồ Chí Minh', description: 'Không gian tiệc sang trọng, sức chứa lớn.', visible: true, image: '/images/vendor-adora.jpg', packages: adoraPackages },
  { id: 6, name: 'Mộc Florist', categoryId: 6, district: 'Quận 3', priceRange: '2 – 15 triệu ₫ / gói', phone: '0911 666 777', email: 'florist@moc.example', address: '5 Tú Xương, Quận 3, TP. Hồ Chí Minh', description: 'Hoa cưới cầm tay, hoa cài áo và hoa trang trí bàn tiệc.', visible: true, image: '/images/vendor-moc.jpg' },
  { id: 7, name: 'Nhà hàng Hạnh Phúc', categoryId: 1, district: 'Quận 10', priceRange: '3 – 5 triệu ₫ / bàn', phone: '028 3865 1234', email: 'hp@restaurant.example', address: '300 3 Tháng 2, Quận 10, TP. Hồ Chí Minh', description: 'Nhà hàng tiệc cưới bình dân, phục vụ nhanh.', visible: false },
  { id: 8, name: 'Hương Makeup', categoryId: 5, district: 'Gò Vấp', priceRange: '3 – 8 triệu ₫ / lần', phone: '0922 888 999', email: 'huong@makeup.example', address: 'Gò Vấp, TP. Hồ Chí Minh', description: 'Trang điểm cô dâu phong cách Hàn Quốc trong trẻo.', visible: true },
  { id: 9, name: 'Soul Sound', categoryId: 7, district: 'Quận 7', priceRange: '8 – 20 triệu ₫ / gói', phone: '0933 000 111', email: 'soul@sound.example', address: 'Quận 7, TP. Hồ Chí Minh', description: 'Âm thanh, ánh sáng và ban nhạc acoustic cho tiệc cưới.', visible: true },
];

export const savedVendorIds = new Set<number>([2, 6, 3]);

export const budgetCategories: BudgetCategory[] = [
  { id: 1, name: 'Nhà hàng', planned: 150_000_000 },
  { id: 2, name: 'Trang trí', planned: 60_000_000 },
  { id: 3, name: 'Trang phục', planned: 40_000_000 },
  { id: 4, name: 'Khác', planned: 50_000_000 },
];

export const expenses: Expense[] = [
  { id: 1, name: 'Đặt cọc sảnh tiệc', categoryId: 1, date: '2026-11-15', amount: 63_000_000 },
  { id: 2, name: 'Thanh toán đợt 2', categoryId: 1, date: '2026-11-22', amount: 45_000_000 },
  { id: 3, name: 'Thực đơn & đồ uống', categoryId: 1, date: '2026-11-24', amount: 18_000_000 },
  { id: 4, name: 'Hoa tươi & backdrop', categoryId: 2, date: '2026-11-23', amount: 28_000_000 },
  { id: 5, name: 'Váy cưới & vest', categoryId: 3, date: '2026-11-19', amount: 20_000_000 },
  { id: 6, name: 'Thiệp, quà & phụ kiện', categoryId: 4, date: '2026-11-25', amount: 12_000_000 },
];

export const conversations: Conversation[] = [
  { id: 1, title: 'Phân bổ ngân sách cưới', subtitle: '300 triệu cho 240 khách', updatedAt: new Date().toISOString() },
  { id: 2, title: 'Lên lịch gửi thiệp mời', updatedAt: new Date().toISOString() },
  { id: 3, title: 'Lưu ý khi chọn nhà hàng', updatedAt: new Date().toISOString() },
  { id: 4, title: 'Checklist trước ngày cưới', updatedAt: '2026-11-20T10:00:00Z' },
  { id: 5, title: 'Xu hướng trang trí 2027', updatedAt: '2026-11-18T10:00:00Z' },
];

export const messages: Record<number, ChatMessage[]> = {
  1: [
    { id: 'm1', role: 'user', content: 'Với ngân sách 300 triệu và 240 khách, mình nên phân bổ chi phí thế nào để không bị vượt?', createdAt: '2026-11-30T09:41:00' },
    {
      id: 'm2', role: 'assistant', createdAt: '2026-11-30T09:41:00',
      content:
        'Linh ơi, mình gợi ý ưu tiên ngân sách cho trải nghiệm của hai bạn và khách mời. Với 300 triệu, bạn có thể tham khảo:\n\n' +
        '| Hạng mục | Tỉ lệ | Số tiền |\n|---|---|---|\n' +
        '| Nhà hàng & tiệc cưới | 60% | 180.000.000 ₫ |\n| Hoa & trang trí | 18% | 54.000.000 ₫ |\n' +
        '| Trang phục & làm đẹp | 14% | 42.000.000 ₫ |\n| Thiệp, quà & các chi phí khác | 8% | 24.000.000 ₫ |\n\n' +
        'Bạn đã chi 186 triệu, còn 114 triệu. Trước khi chốt khoản mới, hãy đối chiếu phần ngân sách còn lại của từng danh mục nhé.',
    },
  ],
};
