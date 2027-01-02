// Màn hình 12 · Trợ lý AI (BKHNK-183, BKHNK-184): khung chat + lịch sử các cuộc trò chuyện
import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { ConfirmDialog, PageHeader } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { aiService, guestService } from '../../services';
import type { Conversation } from '../../types';
import { cn } from '../../utils/format';
import { ChatPanel } from './ChatPanel';

export default function AssistantPage() {
  const toast = useToast();
  const [list, setList] = useState<Conversation[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [guestCount, setGuestCount] = useState<number>();
  const [deleting, setDeleting] = useState(false);

  const load = () => aiService.conversations().then((c) => { setList(c); return c; });
  useEffect(() => {
    load().then((c) => setActive((a) => a ?? c[0]?.id ?? null))
      .catch(() => toast('Chưa tải được danh sách trò chuyện.', 'error'));
    guestService.list().then((g) => setGuestCount(g.length)).catch(() => {});
  }, []);

  const today = new Date().toDateString();
  const todayItems = list.filter((c) => new Date(c.updatedAt).toDateString() === today);
  const older = list.filter((c) => new Date(c.updatedAt).toDateString() !== today);

  const remove = async () => {
    try {
      if (active) await aiService.removeConversation(active);
      toast('Đã xóa cuộc trò chuyện.');
      const c = await load();
      setActive(c[0]?.id ?? null);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Xóa thất bại', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader title="Luôn có người cùng bạn chuẩn bị" subtitle="Gỡ rối từng câu hỏi, dành thêm thời gian cho những khoảnh khắc đáng nhớ." />
      <div className="grid gap-5 lg:grid-cols-[252px_minmax(0,1fr)]">
        <aside className="flex flex-col rounded-xl bg-sage-100/70 p-4 lg:min-h-[640px]">
          <button onClick={() => setActive(null)} className="flex h-[42px] items-center gap-2 rounded-lg bg-white px-4 text-[11px] font-medium text-ink hover:bg-sage-50">
            <Plus size={14} /> Cuộc trò chuyện mới
          </button>
          <div className="mt-6 max-h-[220px] overflow-y-auto lg:max-h-[460px]">
            <Group title="HÔM NAY" items={todayItems} active={active} onPick={setActive} />
            <Group title="TRƯỚC ĐÓ" items={older} active={active} onPick={setActive} />
          </div>
          <div className="mt-auto hidden rounded-xl bg-white/70 p-4 lg:block">
            <p className="text-[11px] font-semibold text-ink">Một lời nhắc nhỏ</p>
            <p className="mt-3 text-[10px] leading-relaxed text-muted">Tôi hỗ trợ các câu hỏi về lập kế hoạch cưới. Thông tin chỉ mang tính tham khảo và không tự thay đổi dữ liệu trong kế hoạch của bạn.</p>
          </div>
        </aside>

        <ChatPanel
          key={active ?? 'new'}
          conversationId={active}
          guestCount={guestCount}
          onConversationCreated={(id) => { load().catch(() => {}); setActive(id); }}
          onDelete={() => setDeleting(true)}
        />
      </div>

      <ConfirmDialog open={deleting} title="Xóa cuộc trò chuyện?" message={<>Lịch sử tư vấn này sẽ bị xóa.<br />Kế hoạch cưới không bị ảnh hưởng.</>}
        confirmText="Xóa trò chuyện" onClose={() => setDeleting(false)} onConfirm={remove} />
    </div>
  );
}

function Group({ title, items, active, onPick }: { title: string; items: Conversation[]; active: number | null; onPick: (id: number) => void }) {
  if (!items.length) return null;
  return (
    <div className="mb-6">
      <p className="px-2 text-[9px] font-medium tracking-wide text-muted">{title}</p>
      <ul className="mt-3 space-y-1">
        {items.map((c) => (
          <li key={c.id}>
            <button onClick={() => onPick(c.id)} className={cn('w-full rounded-lg px-3 py-3 text-left', active === c.id ? 'bg-sage-200/70' : 'hover:bg-white/60')}>
              <p className={cn('truncate text-[11px]', active === c.id ? 'font-semibold text-ink' : 'text-ink-soft')}>{c.title}</p>
              {c.subtitle && active === c.id && <p className="mt-1.5 text-[10px] text-muted">{c.subtitle}</p>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
