// Bảo vệ route theo vai trò (BKHNK-76)
//   - Chưa đăng nhập                -> về trang Đăng nhập
//   - Sai vai trò (Customer/Admin)  -> về trang chính của vai trò đó
// Backend vẫn kiểm tra quyền ở mọi API; chặn ở đây chỉ để người dùng không vào nhầm trang.
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';
import { PATHS } from './paths';

export const homeOf = (role: Role) => (role === 'admin' ? PATHS.adminVendors : PATHS.dashboard);

export function RoleGuard({ role, children }: { role: Role; children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="grid min-h-screen place-items-center text-[12px] text-muted">Đang tải...</div>;
  if (!user) return <Navigate to={PATHS.login} replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={homeOf(user.role)} replace />;
  return <>{children}</>;
}

/** Trang Đăng nhập / Đăng ký: đã đăng nhập rồi thì chuyển thẳng vào trong */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  if (ready && user) return <Navigate to={homeOf(user.role)} replace />;
  return <>{children}</>;
}
