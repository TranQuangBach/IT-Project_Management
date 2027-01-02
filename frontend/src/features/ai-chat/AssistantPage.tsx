// Màn hình 12 · Trợ lý AI (BKHNK-183): khung chat với WedMate AI
import { useEffect, useState } from 'react';
import { PageHeader } from '../../components/ui';
import { guestService } from '../../services';
import { ChatPanel } from './ChatPanel';

export default function AssistantPage() {
  const [active, setActive] = useState<number | null>(null);
  const [guestCount, setGuestCount] = useState<number>();

  useEffect(() => { guestService.list().then((g) => setGuestCount(g.length)).catch(() => {}); }, []);

  return (
    <div>
      <PageHeader title="Luôn có người cùng bạn chuẩn bị" subtitle="Gỡ rối từng câu hỏi, dành thêm thời gian cho những khoảnh khắc đáng nhớ." />
      <ChatPanel conversationId={active} guestCount={guestCount} onConversationCreated={setActive} />
    </div>
  );
}
