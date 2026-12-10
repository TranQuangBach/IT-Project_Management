// Quản lý phiên đăng nhập (BKHNK-75): người dùng hiện tại, khôi phục phiên khi tải lại trang, đăng xuất.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authService } from '../services';
import { tokenStore } from '../services/http';
import type { User } from '../types';

interface AuthCtx {
  user: User | null;
  /** false trong lúc đang kiểm tra token cũ khi mới mở trang */
  ready: boolean;
  setUser: (u: User | null) => void;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  // Khôi phục phiên đăng nhập khi tải lại trang
  useEffect(() => {
    (async () => {
      if (tokenStore.get()) {
        try {
          setUser(await authService.me());
        } catch {
          tokenStore.clear();
        }
      }
      setReady(true);
    })();
  }, []);

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return <Ctx.Provider value={{ user, ready, setUser, logout }}>{children}</Ctx.Provider>;
}
