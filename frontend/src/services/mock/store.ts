// "Backend giả" chạy ngay trong trình duyệt để test giao diện khi backend chưa xong.
// Mọi hàm đều async + có độ trễ nhỏ để thấy được trạng thái "đang tải".
import * as db from './data';
import { ApiError, safeStorage } from '../http';
import type { AuthResult, BudgetCategory, ChatMessage, Conversation, Expense, Guest, Plan, Role, Table, Task, User, Vendor, VendorCategory } from '../../types';

export const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
let nextId = 10_000;
export const newId = () => ++nextId;

const UID_KEY = 'wedmate_mock_uid';
let currentUserId: number | null = Number(safeStorage.get(UID_KEY)) || null;

function me() {
  const u = db.users.find((x) => x.id === currentUserId);
  if (!u) throw new ApiError('Phiên đăng nhập đã hết hạn.', 401);
  return u;
}
const publicUser = ({ password: _p, ...u }: User & { password: string }): User => u;
const signIn = (u: User & { password: string }): AuthResult => {
  currentUserId = u.id;
  safeStorage.set(UID_KEY, String(u.id));
  return { token: 'mock-token-' + u.id, user: publicUser(u) };
};

/** Kế hoạch kèm số ngày đếm ngược và % tiến độ — giống field server tính */
function withCountdown(p: Plan): Plan {
  return { ...clone(p), daysLeft: daysBetweenToday(p.weddingDate), progress: progressOf(p.id) };
}
const daysBetweenToday = (iso: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(iso + 'T00:00:00').getTime() - today.getTime()) / 86_400_000);
};
// % công việc đã xong của kế hoạch
function progressOf(planId: number) {
  const list = db.tasks.filter((t) => t.planId === planId);
  return list.length ? Math.round((100 * list.filter((t) => t.status === 'done').length) / list.length) : 0;
}

export const mockPlan = {
  async get() { await wait(); const p = db.plans[me().id]; return p ? withCountdown(p) : null; },
  async create(p: Omit<Plan, 'id'>) {
    await wait(400);
    const u = me();
    if (db.plans[u.id]) throw new ApiError('Mỗi tài khoản chỉ có 1 kế hoạch cưới.', 409);
    db.plans[u.id] = { ...p, id: newId() };
    return withCountdown(db.plans[u.id]);
  },
  async update(p: Partial<Plan>) {
    await wait();
    const u = me();
    if (!db.plans[u.id]) throw new ApiError('Bạn chưa tạo kế hoạch cưới.', 404);
    db.plans[u.id] = { ...db.plans[u.id], ...p, id: db.plans[u.id].id };
    return withCountdown(db.plans[u.id]);
  },
};

/** Kế hoạch của người đang đăng nhập (chưa có thì báo lỗi như API thật) */
function myPlanId() {
  const p = db.plans[me().id];
  if (!p) throw new ApiError('Bạn chưa tạo kế hoạch cưới.', 404);
  return p.id;
}
const strip = ({ planId: _p, ...t }: Task & { planId: number }): Task => t;
function findTask(id: number) {
  const t = db.tasks.find((x) => x.id === id && x.planId === myPlanId());
  if (!t) throw new ApiError('Không tìm thấy công việc.', 404);
  return t;
}

export const mockTask = {
  async list() { await wait(); const pid = myPlanId(); return db.tasks.filter((t) => t.planId === pid).map(strip); },
  async create(t: Omit<Task, 'id'>) {
    await wait();
    const x = { ...t, id: newId(), planId: myPlanId() };
    db.tasks.unshift(x);
    return strip(x);
  },
  async update(id: number, t: Partial<Omit<Task, 'id'>>) { await wait(150); const x = findTask(id); Object.assign(x, t); return strip(clone(x)); },
  async remove(id: number) { await wait(); findTask(id); db.tasks.splice(db.tasks.findIndex((k) => k.id === id), 1); },
};

export const mockAuth = {
  async login(email: string, password: string, role: Role) {
    await wait(400);
    const u = db.users.find((x) => x.email.toLowerCase() === email.toLowerCase());
    if (!u || u.password !== password) throw new ApiError('Email hoặc mật khẩu chưa đúng.', 401);
    if (u.status === 'locked') throw new ApiError('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.', 403);
    if (u.role !== role) throw new ApiError(role === 'admin' ? 'Tài khoản này không phải quản trị viên.' : 'Vui lòng đăng nhập ở cổng Quản trị viên.', 403);
    return signIn(u);
  },
  async register(fullName: string, email: string, password: string) {
    await wait(400);
    if (db.users.some((x) => x.email.toLowerCase() === email.toLowerCase())) throw new ApiError('Email này đã được đăng ký.', 409);
    const u = { id: newId(), fullName, email, password, role: 'couple' as const, status: 'active' as const };
    db.users.push(u);
    return signIn(u);
  },
  async me() { await wait(100); return publicUser(me()); },
  logout() { currentUserId = null; safeStorage.remove(UID_KEY); },
  async updateProfile(data: { fullName: string; email: string }) {
    await wait();
    const u = me();
    if (db.users.some((x) => x.id !== u.id && x.email.toLowerCase() === data.email.toLowerCase())) throw new ApiError('Email này đã được sử dụng.', 409);
    Object.assign(u, data);
    return publicUser(u);
  },
  async changePassword(current: string, next: string) {
    await wait();
    const u = me();
    if (u.password !== current) throw new ApiError('Mật khẩu hiện tại chưa đúng.', 400);
    if (next === current) throw new ApiError('Mật khẩu mới phải khác mật khẩu hiện tại.', 400);
    u.password = next;
    return { token: 'mock-token-' + u.id };
  },
};

// Khách mời & bàn tiệc — chép từ mock của bản WedMate đầy đủ; chỉ dùng được khi đã có kế hoạch cưới (myPlanId)
export const mockGuest = {
  async listGuests() { await wait(); myPlanId(); return clone(db.guests) as Guest[]; },
  async createGuest(g: Omit<Guest, 'id' | 'tableId'>) {
    await wait(); myPlanId(); const x = { ...g, id: newId(), tableId: null }; db.guests.unshift(x); return x;
  },
  async updateGuest(id: number, g: Partial<Guest>) {
    await wait(150); myPlanId(); const x = db.guests.find((k) => k.id === id)!;
    Object.assign(x, g);
    if (x.rsvp !== 'confirmed') x.tableId = null;
    return clone(x);
  },
  async deleteGuest(id: number) { await wait(); myPlanId(); db.guests.splice(db.guests.findIndex((k) => k.id === id), 1); },
  async importGuests(rows: Omit<Guest, 'id' | 'tableId'>[]) {
    await wait(500); myPlanId();
    const valid = rows.filter((r) => r.fullName?.trim());
    valid.forEach((r) => db.guests.unshift({ ...r, id: newId(), tableId: null }));
    return { count: valid.length, skipped: rows.length - valid.length };
  },
  async listTables() { await wait(); myPlanId(); return clone(db.tables) as Table[]; },
  async createTable(t: Omit<Table, 'id'>) { await wait(); myPlanId(); const x = { ...t, id: newId() }; db.tables.push(x); return x; },
  async deleteTable(id: number) {
    await wait(); myPlanId(); db.guests.forEach((g) => { if (g.tableId === id) g.tableId = null; });
    db.tables.splice(db.tables.findIndex((t) => t.id === id), 1);
  },
};

// Nhà cung cấp — chép từ mock của bản WedMate đầy đủ; chỉ dùng được khi đã có kế hoạch cưới (myPlanId)
export const mockVendor = {
  async listVendorCategories() { await wait(); myPlanId(); return clone(db.vendorCategories) as VendorCategory[]; },
  async listVendors(all = false) { await wait(); myPlanId(); return clone(all ? db.vendors : db.vendors.filter((v) => v.visible)) as Vendor[]; },
  async getVendor(id: number) {
    await wait(); myPlanId(); const v = db.vendors.find((x) => x.id === id);
    if (!v || !v.visible) throw new ApiError('Thông tin không còn hiển thị', 404);
    return clone(v);
  },
  async savedVendorIds() { await wait(100); myPlanId(); return [...db.savedVendorIds]; },
  async toggleSaveVendor(id: number) {
    await wait(150); myPlanId();
    if (db.savedVendorIds.has(id)) db.savedVendorIds.delete(id); else db.savedVendorIds.add(id);
    return db.savedVendorIds.has(id);
  },
};

// Ngân sách — chép từ mock của bản WedMate đầy đủ; chỉ dùng được khi đã có kế hoạch cưới (myPlanId)
export const mockBudget = {
  async listBudgetCategories() { await wait(); myPlanId(); return clone(db.budgetCategories) as BudgetCategory[]; },
  async createBudgetCategory(name: string, planned = 0) {
    await wait(); myPlanId();
    if (db.budgetCategories.some((c) => c.name === name)) throw new ApiError('Danh mục này đã có.', 409);
    const x = { id: newId(), name, planned }; db.budgetCategories.push(x); return x;
  },
  async updateBudgetCategory(id: number, c: Partial<Omit<BudgetCategory, 'id'>>) {
    await wait(); myPlanId();
    if (c.name && db.budgetCategories.some((k) => k.name === c.name && k.id !== id)) throw new ApiError('Danh mục này đã có.', 409);
    if (c.planned !== undefined && c.planned < 0) throw new ApiError('Dự toán phải lớn hơn hoặc bằng 0.', 400);
    const x = db.budgetCategories.find((k) => k.id === id)!; Object.assign(x, c); return clone(x);
  },
  async deleteBudgetCategory(id: number) {
    await wait(); myPlanId();
    if (db.expenses.some((e) => e.categoryId === id)) throw new ApiError('Danh mục có khoản chi không thể xóa.', 409);
    db.budgetCategories.splice(db.budgetCategories.findIndex((c) => c.id === id), 1);
  },
  async listExpenses() { await wait(); myPlanId(); return clone(db.expenses) as Expense[]; },
  async createExpense(e: Omit<Expense, 'id'>) { await wait(); myPlanId(); const x = { ...e, id: newId() }; db.expenses.unshift(x); return x; },
  async updateExpense(id: number, e: Partial<Expense>) {
    await wait(); myPlanId(); const x = db.expenses.find((k) => k.id === id)!; Object.assign(x, e); return clone(x);
  },
  async deleteExpense(id: number) { await wait(); myPlanId(); db.expenses.splice(db.expenses.findIndex((k) => k.id === id), 1); },
};

// Trợ lý AI — chép từ mock của bản WedMate đầy đủ; chỉ dùng được khi đã có kế hoạch cưới (myPlanId)
export const mockAi = {
  async listConversations() { await wait(150); myPlanId(); return clone(db.conversations) as Conversation[]; },
  async deleteConversation(id: number) {
    await wait(); myPlanId();
    db.conversations.splice(db.conversations.findIndex((c) => c.id === id), 1); delete db.messages[id];
  },
  async getMessages(id: number) { await wait(200); myPlanId(); return clone(db.messages[id] ?? []) as ChatMessage[]; },
  async sendMessage(conversationId: number | null, content: string) {
    await wait(1200); myPlanId();
    let cid = conversationId;
    if (!cid) {
      cid = newId();
      db.conversations.unshift({ id: cid, title: content.slice(0, 40), updatedAt: new Date().toISOString() });
      db.messages[cid] = [];
    }
    const now = new Date().toISOString();
    const userMsg: ChatMessage = { id: newId(), role: 'user', content, createdAt: now };
    const reply: ChatMessage = { id: newId(), role: 'assistant', content: mockReply(content), createdAt: now };
    db.messages[cid].push(userMsg, reply);
    return { conversationId: cid, message: reply };
  },
};

// Câu trả lời giả lập — khi chạy backend thật, Gemini sẽ trả lời.
function mockReply(q: string): string {
  const t = q.toLowerCase();
  const spent = db.expenses.reduce((s, e) => s + e.amount, 0);
  const budget = db.plans[me().id]?.budget ?? 0;
  const fm = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
  if (t.includes('tiết kiệm'))
    return 'Một vài cách tiết kiệm mà vẫn trọn vẹn:\n\n- **Chọn ngày thường** thay vì cuối tuần, nhiều nhà hàng giảm 10–15%.\n- **Gộp gói** trang trí và hoa cùng một bên để được giá tốt hơn.\n- **Thiệp điện tử** cho bạn bè, chỉ in thiệp giấy cho người lớn.\n- Chốt số bàn sau khi có **RSVP**, tránh đặt dư bàn.';
  if (t.includes('checklist'))
    return 'Checklist gợi ý cho tháng này:\n\n1. Chốt thực đơn và số bàn với nhà hàng\n2. Gửi thiệp mời đợt 1 và nhắc khách phản hồi\n3. Thử váy cưới lần 2\n4. Xác nhận concept trang trí\n5. Đặt lịch makeup thử';
  if (t.includes('ngân sách') || t.includes('chi phí'))
    return `Hiện bạn đã chi **${fm(spent)}** trên tổng **${fm(budget)}**, còn lại **${fm(budget - spent)}**.\n\nGợi ý giữ tỉ lệ: nhà hàng ~60%, trang trí ~18%, trang phục ~14%, chi phí khác ~8%.`;
  return 'Mình là WedMate AI (đang chạy chế độ dữ liệu mẫu). Khi kết nối backend và Gemini, mình sẽ trả lời dựa trên kế hoạch thật của hai bạn nhé!';
}
