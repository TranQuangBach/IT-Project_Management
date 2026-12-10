import { Navigate, Route, Routes } from 'react-router-dom';
import DesignSystemPage from '../pages/DesignSystemPage';
import PlaceholderPage from '../pages/PlaceholderPage';
import { PATHS } from './paths';

/**
 * Cấu hình định tuyến (BKHNK-43).
 * Hiện tất cả là trang tạm; mỗi task sau sẽ thay bằng trang thật:
 *   - Bảo vệ route theo vai trò Customer/Admin: BKHNK-76
 *   - Layout chung (Sidebar, Header):           BKHNK-62
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route path={PATHS.home} element={<PlaceholderPage title="Trang chủ" task="BKHNK-62" />} />
      <Route path={PATHS.login} element={<PlaceholderPage title="Đăng nhập" task="BKHNK-75" />} />
      <Route path={PATHS.register} element={<PlaceholderPage title="Đăng ký" task="BKHNK-75" />} />
      <Route path={PATHS.createPlan} element={<PlaceholderPage title="Khởi tạo kế hoạch cưới" task="BKHNK-88" />} />

      {/* Cặp đôi */}
      <Route path={PATHS.app} element={<Navigate to={PATHS.dashboard} replace />} />
      <Route path={PATHS.dashboard} element={<PlaceholderPage title="Tổng quan" task="BKHNK-106" />} />
      <Route path={PATHS.tasks} element={<PlaceholderPage title="Công việc" task="BKHNK-89" />} />
      <Route path={PATHS.guests} element={<PlaceholderPage title="Khách mời" task="BKHNK-103" />} />
      <Route path={PATHS.seating} element={<PlaceholderPage title="Sơ đồ bàn tiệc" task="BKHNK-103" />} />
      <Route path={PATHS.budget} element={<PlaceholderPage title="Ngân sách" task="BKHNK-117" />} />
      <Route path={PATHS.vendors} element={<PlaceholderPage title="Nhà cung cấp" task="BKHNK-104" />} />
      <Route path={`${PATHS.vendors}/:id`} element={<PlaceholderPage title="Chi tiết nhà cung cấp" task="BKHNK-104" />} />
      <Route path={PATHS.assistant} element={<PlaceholderPage title="Trợ lý AI" task="BKHNK-183" />} />
      <Route path={PATHS.profile} element={<PlaceholderPage title="Hồ sơ cá nhân" task="BKHNK-76" />} />

      {/* Quản trị viên */}
      <Route path={PATHS.admin} element={<Navigate to={PATHS.adminVendors} replace />} />
      <Route path={PATHS.adminVendors} element={<PlaceholderPage title="Quản lý nhà cung cấp" task="BKHNK-118" />} />
      <Route path={PATHS.adminCategories} element={<PlaceholderPage title="Danh mục dịch vụ" task="BKHNK-118" />} />
      <Route path={PATHS.adminUsers} element={<PlaceholderPage title="Quản lý tài khoản" task="BKHNK-118" />} />

      {/* Xem nhanh Design System (BKHNK-61) */}
      <Route path={PATHS.designSystem} element={<DesignSystemPage />} />

      <Route path="*" element={<Navigate to={PATHS.home} replace />} />
    </Routes>
  );
}
