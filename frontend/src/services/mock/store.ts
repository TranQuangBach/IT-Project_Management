// "Backend giả" chạy ngay trong trình duyệt để test giao diện khi backend chưa xong.
// Mọi hàm đều async + có độ trễ nhỏ để thấy được trạng thái "đang tải".
import * as db from './data';
import { ApiError, safeStorage } from '../http';
import type { AuthResult, Role, User } from '../../types';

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
