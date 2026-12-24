// Nút "Hỏi WedMate" + cửa sổ chat nổi ở mọi trang của cặp đôi (BKHNK-183, Figma khung 22)
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Maximize2, Sparkles, X } from 'lucide-react';
import { PATHS } from '../../routes/paths';
import { ChatPanel } from './ChatPanel';

export function AIWidget() {
  const [open, setOpen] = useState(false);
  const [cid, setCid] = useState<number | null>(null);
  return (
    <>
      {open && (
        <div className="fixed inset-x-3 bottom-40 z-40 sm:inset-x-auto sm:right-10 sm:w-[420px] lg:bottom-20">
          <div className="relative rounded-xl shadow-2xl ring-1 ring-line">
            <div className="absolute right-12 top-5 z-10 flex gap-3 text-muted">
              <Link to={PATHS.assistant} title="Mở trang Trợ lý AI" aria-label="Mở trang Trợ lý AI" className="hover:text-ink"><Maximize2 size={16} /></Link>
            </div>
            <button onClick={() => setOpen(false)} className="absolute right-5 top-5 z-10 text-muted hover:text-ink" aria-label="Đóng"><X size={18} /></button>
            <ChatPanel compact conversationId={cid} onConversationCreated={setCid} />
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-24 right-5 z-40 flex h-11 items-center gap-2 rounded-full bg-forest pl-3.5 pr-4 text-[11px] font-medium text-white shadow-lg hover:bg-forest-600 lg:bottom-6 lg:right-10"
      >
        <Sparkles size={18} /> Hỏi WedMate
      </button>
    </>
  );
}
