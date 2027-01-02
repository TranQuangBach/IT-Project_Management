// Khung trò chuyện với WedMate AI (BKHNK-183, câu hỏi nhanh & lịch sử: BKHNK-184) — dùng chung cho trang "Trợ lý AI" và cửa sổ nổi.
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, MoreHorizontal, Sparkles, Trash2 } from 'lucide-react';
import { Markdown } from '../../components/ui/Markdown';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { aiService } from '../../services';
import type { ChatMessage } from '../../types';
import { cn, formatDate, formatMillions } from '../../utils/format';

const MAX_MESSAGE = 2000; // giống giới hạn của API /ai/chat
const QUICK = ['Cách tiết kiệm chi phí?', 'Lập checklist tháng này'];
/** Gợi ý khi cuộc trò chuyện còn trống: chữ trên nút -> câu hỏi gửi đi */
const STARTERS = [{ label: 'Gợi ý ngân sách', text: 'Gợi ý phân bổ ngân sách cưới cho mình' }, ...QUICK.map((q) => ({ label: q, text: q }))];

export function ChatPanel({
  conversationId, onConversationCreated, onDelete, compact = false, guestCount,
}: {
  conversationId: number | null;
  onConversationCreated?: (id: number) => void;
  onDelete?: () => void;
  compact?: boolean;
  guestCount?: number;
}) {
  const { plan, user } = useAuth();
  const toast = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState('');
  const [menu, setMenu] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const cid = useRef<number | null>(conversationId);

  useEffect(() => {
    cid.current = conversationId;
    if (!conversationId) { setMessages([]); return; }
    aiService.messages(conversationId).then(setMessages).catch(() => setMessages([]));
  }, [conversationId]);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages, sending]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || sending) return;
    setInput('');
    setMessages((m) => [...m, { id: 'tmp' + Date.now(), role: 'user', content, createdAt: new Date().toISOString() }]);
    setSending(true);
    try {
      const res = await aiService.send(cid.current, content);
      if (!cid.current) { cid.current = res.conversationId; onConversationCreated?.(res.conversationId); }
      setMessages((m) => [...m, res.message]);
    } catch (e) {
      setMessages((m) => m.slice(0, -1));
      setInput(content);
      toast(e instanceof Error ? e.message : 'AI đang tạm gián đoạn', 'error');
    } finally {
      setSending(false);
    }
  };

  const time = (iso: string) => new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const name = user?.fullName.split(' ').pop();

  return (
    <div className={cn('flex h-full flex-col rounded-xl bg-white', !compact && 'min-h-[640px]')}>
      {/* Header */}
      <div className="flex items-start justify-between px-6 pb-3 pt-5">
        <div>
          <p className="flex items-center gap-2 text-[17px] font-semibold text-ink"><Sparkles size={18} /> WedMate AI</p>
          <p className="mt-1.5 text-[10px] text-muted">Người bạn đồng hành cho ngày chung đôi</p>
        </div>
        {onDelete && conversationId && (
          <div className="relative">
            <button onClick={() => setMenu((v) => !v)} className="text-muted hover:text-ink" aria-label="Tùy chọn cuộc trò chuyện"><MoreHorizontal size={20} /></button>
            {menu && (
              <div className="absolute right-0 top-7 z-10 w-48 rounded-xl border border-line bg-white p-1.5 shadow-lg" onMouseLeave={() => setMenu(false)}>
                <button onClick={() => { setMenu(false); onDelete(); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-rose-600 hover:bg-rose-50">
                  <Trash2 size={14} /> Xóa cuộc trò chuyện
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ngữ cảnh kế hoạch AI đang dùng */}
      {plan && (
        <div className="mx-5 rounded-md bg-sage-50 px-3 py-2.5 text-[9px] text-ink-soft">
          <span className="font-medium">Đang tư vấn theo:</span>&nbsp; {formatMillions(plan.budget)} ₫ &nbsp;·&nbsp;
          {guestCount !== undefined && <> {guestCount} khách &nbsp;·&nbsp;</>} Ngày cưới {formatDate(plan.weddingDate)}
        </div>
      )}

      {/* Tin nhắn */}
      <div className={cn('flex-1 space-y-6 overflow-y-auto px-5 py-6', compact ? 'max-h-[52vh]' : 'max-h-[60vh] lg:max-h-[520px]')} aria-live="polite">
        {messages.length === 0 && (
          <div className="py-6">
            <p className="text-[14px] font-semibold text-ink">Mình có thể giúp gì cho {name ?? 'bạn'}?</p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">Hỏi về checklist, ngân sách, khách mời hoặc cách chọn nhà cung cấp.</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {STARTERS.map((s) => (
                <button key={s.label} onClick={() => send(s.text)} className="rounded-md bg-sage-50 px-3.5 py-2 text-[10px] text-ink-soft hover:bg-sage-100">{s.label}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, idx) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex flex-col items-end">
              <div className="max-w-[85%] whitespace-pre-line break-words rounded-xl bg-sage-100 px-4 py-3.5 text-[12px] leading-relaxed text-ink-soft sm:max-w-[70%]">{m.content}</div>
              <span className="mt-2 text-[9px] text-subtle">Bạn · {time(m.createdAt)}</span>
            </div>
          ) : (
            <div key={m.id} className="flex gap-3">
              <Sparkles size={20} className="mt-0.5 shrink-0 text-forest" />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-ink">WedMate AI</p>
                <div className="mt-2"><Markdown text={m.content} /></div>
                <p className="mt-2 text-[9px] text-subtle">{time(m.createdAt)} &nbsp;·&nbsp; Nội dung do AI tạo, vui lòng kiểm tra lại thông tin.</p>
                {idx === messages.length - 1 && !sending && (
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {QUICK.map((q) => (
                      <button key={q} onClick={() => send(q)} className="rounded-md bg-sage-50 px-3.5 py-2 text-[10px] text-ink-soft hover:bg-sage-100">{q}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ),
        )}
        {sending && <p className="flex items-center gap-3 text-[11px] text-muted"><Sparkles size={20} className="text-forest" /> WedMate đang trả lời...</p>}
        <div ref={bottom} />
      </div>

      {/* Ô nhập: Enter để gửi, Shift + Enter để xuống dòng */}
      <form
        onSubmit={(e) => { e.preventDefault(); send(input); }}
        className="m-5 mt-0 flex items-end gap-2 rounded-xl border border-line bg-white py-2 pl-4 pr-2 focus-within:border-sage-600"
      >
        <textarea
          value={input}
          rows={Math.min(4, input.split('\n').length)}
          maxLength={MAX_MESSAGE}
          readOnly={sending}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } }}
          placeholder="Hỏi WedMate về kế hoạch cưới của bạn..."
          aria-label="Câu hỏi cho WedMate AI"
          className="flex-1 resize-none bg-transparent py-[9px] text-[12px] leading-[18px] outline-none placeholder:text-[#9aa198]"
        />
        <button disabled={!input.trim() || sending} className="grid size-[35px] place-items-center rounded-lg bg-forest text-white disabled:opacity-40" aria-label="Gửi">
          <ArrowUp size={18} />
        </button>
      </form>
    </div>
  );
}
