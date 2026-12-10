// Trang "Hồ sơ & cài đặt" của cặp đôi (BKHNK-76)
import { PageHeader } from '../../components/ui';
import { ProfileTab } from './ProfileTab';

export default function ProfilePage() {
  return (
    <div>
      <PageHeader title="Thông tin của chúng mình" subtitle="Chăm chút cho tài khoản và kế hoạch của hai bạn." />
      <ProfileTab />
    </div>
  );
}
