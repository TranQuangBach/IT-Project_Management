import { Link } from 'react-router-dom';
import { PATHS } from '../routes/paths';

/**
 * Trang tạm cho các màn hình chưa làm.
 * Mỗi trang ghi rõ task Jira sẽ xây dựng nó để cả nhóm dễ theo dõi.
 */
export default function PlaceholderPage({ title, task }: { title: string; task: string }) {
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="max-w-md text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">WedMate</p>
        <h1 className="mt-3 font-serif text-3xl text-forest">{title}</h1>
        <p className="mt-3 text-sm text-muted">
          Màn hình này đang được xây dựng ở task <span className="font-medium text-ink">{task}</span>.
        </p>
        <Link to={PATHS.home} className="mt-6 inline-block text-sm font-medium text-forest underline underline-offset-4">
          Về trang chủ
        </Link>
      </div>
    </main>
  );
}
