import { Navigate, Route, Routes } from 'react-router-dom';
import AssistantPage from '../features/ai-chat/AssistantPage';
import LoginPage from '../features/auth/LoginPage';
import ProfilePage from '../features/auth/ProfilePage';
import RegisterPage from '../features/auth/RegisterPage';
import BudgetPage from '../features/budget/BudgetPage';
import GuestsPage from '../features/guests/GuestsPage';
import SeatingPage from '../features/guests/SeatingPage';
import TasksPage from '../features/tasks/TasksPage';
import { VendorDetail, Vendors } from '../features/vendors/VendorsPage';
import CreatePlanPage from '../features/wedding-plan/CreatePlanPage';
import { AppLayout } from '../layouts/AppLayout';
import DesignSystemPage from '../pages/DesignSystemPage';
import HomePage from '../pages/HomePage';
import PlaceholderPage from '../pages/PlaceholderPage';
import { PATHS } from './paths';
import { GuestOnly, NoPlanYet, RoleGuard } from './RoleGuard';

// Trang tạm nằm trong layout (đã có sidebar, header)
const Todo = ({ title, task }: { title: string; task: string }) => <PlaceholderPage embedded title={title} task={task} />;

/**
 * Bảng định tuyến.
 *   - /app/*   : khu vực của cặp đôi, dùng AppLayout
 *   - /admin/* : khu vực quản trị, dùng AppLayout admin
 * Mỗi khu vực được RoleGuard bảo vệ theo vai trò Customer/Admin (BKHNK-76)
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route path={PATHS.home} element={<HomePage />} />
      <Route path={PATHS.login} element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route path={PATHS.register} element={<GuestOnly><RegisterPage /></GuestOnly>} />
      <Route path={PATHS.createPlan} element={<RoleGuard role="couple"><NoPlanYet><CreatePlanPage /></NoPlanYet></RoleGuard>} />

      {/* Cặp đôi */}
      <Route path={PATHS.app} element={<RoleGuard role="couple" needPlan><AppLayout /></RoleGuard>}>
        <Route index element={<Navigate to="tong-quan" replace />} />
        <Route path="tong-quan" element={<Todo title="Tổng quan" task="BKHNK-106" />} />
        <Route path="cong-viec" element={<TasksPage />} />
        <Route path="khach-moi" element={<GuestsPage />} />
        <Route path="khach-moi/so-do" element={<SeatingPage />} />
        <Route path="ngan-sach" element={<BudgetPage />} />
        <Route path="nha-cung-cap" element={<Vendors />} />
        <Route path="nha-cung-cap/:id" element={<VendorDetail />} />
        <Route path="tro-ly-ai" element={<AssistantPage />} />
        <Route path="ho-so" element={<ProfilePage />} />
        <Route path="ho-so/:tab" element={<ProfilePage />} />
      </Route>

      {/* Quản trị viên */}
      <Route path={PATHS.admin} element={<RoleGuard role="admin"><AppLayout admin /></RoleGuard>}>
        <Route index element={<Navigate to="nha-cung-cap" replace />} />
        <Route path="nha-cung-cap" element={<Todo title="Quản lý nhà cung cấp" task="BKHNK-118" />} />
        <Route path="danh-muc" element={<Todo title="Danh mục dịch vụ" task="BKHNK-118" />} />
        <Route path="tai-khoan" element={<Todo title="Quản lý tài khoản" task="BKHNK-118" />} />
      </Route>

      {/* Xem nhanh Design System (BKHNK-61) */}
      <Route path={PATHS.designSystem} element={<DesignSystemPage />} />

      <Route path="*" element={<Navigate to={PATHS.home} replace />} />
    </Routes>
  );
}
