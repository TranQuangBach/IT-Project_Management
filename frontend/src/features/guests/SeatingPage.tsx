// Màn hình 08 · Sơ đồ bàn tiệc (BKHNK-103): xếp khách đã xác nhận vào bàn
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Plus, Trash2, X } from 'lucide-react';
import { guestService, tableService } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import {
  Button, Card, Checkbox, ConfirmDialog, EmptyState, ErrorState, Field, Input, LoadingState, Modal, PageHeader, UnderlineTabs,
} from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { cn } from '../../utils/format';
import { downloadCsv } from '../../utils/csv';
import type { Guest, Table } from '../../types';
import { PATHS } from '../../routes/paths';

const seatsOf = (g: Guest) => 1 + g.companions;

export default function Seating() {
  const nav = useNavigate();
  const toast = useToast();
  const { data, setData, loading, error, reload } = useAsync(async () => {
    const [tables, guests] = await Promise.all([tableService.list(), guestService.list()]);
    return { tables, guests };
  });
  const [selected, setSelected] = useState<number | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Table | null>(null);
  const [busy, setBusy] = useState(false);

  const tables = data?.tables ?? [];
  const guests = data?.guests ?? [];
  const confirmed = guests.filter((g) => g.rsvp === 'confirmed');
  const usedSeats = (tid: number) => guests.filter((g) => g.tableId === tid).reduce((s, g) => s + seatsOf(g), 0);
  const seatedPeople = confirmed.filter((g) => g.tableId).reduce((s, g) => s + seatsOf(g), 0);
  const totalPeople = confirmed.reduce((s, g) => s + seatsOf(g), 0);
  const current = tables.find((t) => t.id === (selected ?? tables[0]?.id));
  const atTable = current ? guests.filter((g) => g.tableId === current.id) : [];

  const assign = async (guestIds: number[], tableId: number | null) => {
    setData((d) => d && { ...d, guests: d.guests.map((g) => (guestIds.includes(g.id) ? { ...g, tableId } : g)) });
    try { await Promise.all(guestIds.map((id) => guestService.update(id, { tableId }))); }
    catch { toast('Không thể cập nhật chỗ ngồi', 'error'); reload(); }
  };

  const exportCsv = () => downloadCsv('so-do-ban-tiec.csv', ['Bàn', 'Ghi chú', 'Khách', 'Đi kèm'],
    tables.flatMap((t) => guests.filter((g) => g.tableId === t.id).map((g) => [String(t.number).padStart(2, '0'), t.label, g.fullName, g.companions])));

  return (
    <div>
      <PageHeader title="Một chỗ ngồi, một niềm vui" subtitle="Sắp xếp bàn tiệc để những cuộc trò chuyện thêm gần gũi."
        actions={<Button variant="outline" onClick={exportCsv}><Download size={14} /> Xuất sơ đồ</Button>} />

      <Card className="mb-6">
        <UnderlineTabs value="seat" onChange={(v) => v === 'list' && nav(PATHS.guests)}
          items={[{ value: 'list', label: 'Danh sách khách mời' }, { value: 'seat', label: 'Sơ đồ bàn tiệc' }]} />
      </Card>

      {loading ? <LoadingState text="Đang tải sơ đồ bàn tiệc..." />
        : error ? <ErrorState title="Chưa thể tải sơ đồ." onRetry={reload} />
        : (
          <>
            <Card className="flex flex-wrap items-center gap-x-14 gap-y-4 px-6 py-4">
              <Summary value={tables.length} label="bàn tiệc" />
              <Summary value={`${seatedPeople} / ${totalPeople}`} label="khách đã xếp chỗ" />
              <Summary value={totalPeople - seatedPeople} label="khách chưa xếp" />
              <Button variant="outline" className="ml-auto w-[170px]" onClick={() => setAdding(true)}><Plus size={15} /> Thêm bàn</Button>
            </Card>

            {tables.length === 0 ? (
              <div className="mt-6"><EmptyState title="Chưa có bàn tiệc nào" message="Tạo bàn đầu tiên để sắp xếp chỗ ngồi cho khách đã xác nhận."
                action={<Button size="sm" variant="outline" onClick={() => setAdding(true)}>Thêm bàn tiệc</Button>} /></div>
            ) : (
              <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
                <Card className="p-5">
                  <p className="text-[16px] font-semibold text-ink">Sảnh tiệc</p>
                  <p className="mt-2 text-[10px] text-muted">{tables.length} bàn · Tối đa {tables[0]?.capacity ?? 10} khách/bàn</p>
                  <div className="mx-auto mt-5 grid h-[39px] max-w-[294px] place-items-center rounded-lg bg-sage-100 text-[11px] tracking-[0.4em] text-forest">SÂN KHẤU</div>
                  <div className="mt-6 grid grid-cols-3 gap-y-2 sm:grid-cols-4 md:grid-cols-6">
                    {tables.map((t) => (
                      <TableDot key={t.id} table={t} used={usedSeats(t.id)} active={current?.id === t.id} onClick={() => setSelected(t.id)} />
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-8 border-t border-line pt-5 text-[10px] text-muted">
                    <Legend color="bg-rose" label="Đang chọn" /><Legend color="bg-sage-600" label="Đã có khách" /><Legend color="bg-[#dfe3dc]" label="Chỗ trống" />
                  </div>
                </Card>

                {current && (
                  <Card className="flex flex-col p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[22px] font-semibold text-ink">Bàn {String(current.number).padStart(2, '0')}</p>
                        <p className="mt-1.5 text-[11px] text-muted">{current.label || 'Chưa đặt tên nhóm'}</p>
                      </div>
                      <span className="rounded-lg bg-sage-100 px-3 py-2 text-[11px] font-medium text-forest">{usedSeats(current.id)} / {current.capacity}</span>
                    </div>
                    <div className="my-5 h-px bg-line" />
                    <p className="text-[9px] font-medium tracking-wide text-muted">KHÁCH TẠI BÀN</p>
                    <ul className="mt-3 divide-y divide-line">
                      {atTable.map((g) => (
                        <li key={g.id} className="flex items-center justify-between py-3.5">
                          <div>
                            <p className="text-[12px] font-medium text-ink-soft">{g.fullName}</p>
                            <p className="mt-1 text-[10px] text-muted">{g.companions ? `Cùng ${g.companions} người đi kèm` : 'Không có người đi kèm'}</p>
                          </div>
                          <button onClick={() => assign([g.id], null)} className="text-muted hover:text-rose-600" aria-label="Bỏ khỏi bàn"><X size={17} /></button>
                        </li>
                      ))}
                    </ul>
                    {current.capacity - usedSeats(current.id) > 0 && (
                      <div className="mt-4 rounded-lg border border-dashed border-field px-4 py-5 text-[11px] text-muted">
                        Còn {current.capacity - usedSeats(current.id)} chỗ trống tại bàn này
                      </div>
                    )}
                    <Button variant="outline" className="mt-5 w-full justify-start" onClick={() => setAssigning(true)}
                      disabled={current.capacity - usedSeats(current.id) <= 0}><Plus size={15} /> Xếp khách vào bàn</Button>
                    <p className="mt-4 text-[10px] text-muted">Chỉ xếp chỗ cho khách đã xác nhận.</p>
                    <button onClick={() => setDeleting(current)} className="mt-auto flex items-center gap-1.5 pt-6 text-[11px] text-rose-600 hover:underline">
                      <Trash2 size={13} /> Xóa bàn này
                    </button>
                  </Card>
                )}
              </div>
            )}
          </>
        )}

      {assigning && current && (
        <AssignModal
          free={current.capacity - usedSeats(current.id)}
          guests={confirmed.filter((g) => !g.tableId)}
          onClose={() => setAssigning(false)}
          onSave={async (ids) => { await assign(ids, current.id); setAssigning(false); toast('Đã xếp khách vào bàn.'); }}
        />
      )}
      {adding && (
        <AddTableModal nextNumber={Math.max(0, ...tables.map((t) => t.number)) + 1} busy={busy} onClose={() => setAdding(false)}
          onSave={async (t) => {
            setBusy(true);
            try { const c = await tableService.create(t); setData((d) => d && { ...d, tables: [...d.tables, c] }); setSelected(c.id); setAdding(false); toast('Đã thêm bàn.'); }
            catch (e) { toast(e instanceof Error ? e.message : 'Không thể thêm bàn', 'error'); }
            finally { setBusy(false); }
          }} />
      )}
      <ConfirmDialog open={!!deleting} loading={busy} title={`Xóa bàn ${String(deleting?.number ?? '').padStart(2, '0')}?`}
        message={<>Khách tại bàn sẽ trở về danh sách<br />chưa xếp chỗ, không bị xóa.</>} confirmText="Xóa bàn"
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          setBusy(true);
          try {
            await tableService.remove(deleting.id);
            setData((d) => d && { tables: d.tables.filter((t) => t.id !== deleting.id), guests: d.guests.map((g) => (g.tableId === deleting.id ? { ...g, tableId: null } : g)) });
            setSelected(null); setDeleting(null); toast('Đã xóa bàn.');
          } finally { setBusy(false); }
        }} />
    </div>
  );
}

function Summary({ value, label }: { value: number | string; label: string }) {
  return <p className="flex items-baseline gap-4"><span className="text-[24px] font-semibold text-ink">{value}</span><span className="text-[10px] text-muted">{label}</span></p>;
}
function Legend({ color, label }: { color: string; label: string }) {
  return <span className="flex items-center gap-2"><span className={cn('size-2 rounded-full', color)} />{label}</span>;
}

function TableDot({ table, used, active, onClick }: { table: Table; used: number; active: boolean; onClick: () => void }) {
  const seats = Array.from({ length: table.capacity });
  return (
    <button onClick={onClick} className="group mx-auto flex w-24 flex-col items-center py-1">
      <div className="relative size-[86px]">
        {seats.map((_, i) => {
          const a = (i / table.capacity) * 2 * Math.PI - Math.PI / 2;
          return (
            <span key={i} className={cn('absolute size-[7px] rounded-full', i < used ? (active ? 'bg-rose' : 'bg-sage-600') : 'bg-[#dfe3dc]')}
              style={{ left: 43 + 39 * Math.cos(a) - 3.5, top: 43 + 39 * Math.sin(a) - 3.5 }} />
          );
        })}
        <div className={cn('absolute inset-[15px] grid place-items-center rounded-full text-[17px] font-semibold transition',
          active ? 'bg-rose text-white' : used ? 'bg-sage-100 text-forest group-hover:bg-sage-200' : 'bg-[#f2f3ef] text-muted group-hover:bg-sage-50')}>
          {String(table.number).padStart(2, '0')}
        </div>
      </div>
      <span className="mt-1 text-[9px] text-muted">{used}/{table.capacity} khách</span>
    </button>
  );
}

function AssignModal({ guests, free, onClose, onSave }: { guests: Guest[]; free: number; onClose: () => void; onSave: (ids: number[]) => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [q, setQ] = useState('');
  const used = picked.reduce((s, id) => s + seatsOf(guests.find((g) => g.id === id)!), 0);
  const shown = useMemo(() => guests.filter((g) => g.fullName.toLowerCase().includes(q.toLowerCase())).slice(0, 50), [guests, q]);
  return (
    <Modal open title="Xếp khách vào bàn" onClose={onClose}
      footer={<><Button variant="outline" onClick={onClose}>Hủy</Button><Button disabled={!picked.length} onClick={() => onSave(picked)}>Xếp {picked.length} khách</Button></>}>
      <p className="text-[11px] text-muted">Còn {free - used} chỗ trống · {guests.length} khách đã xác nhận chưa có chỗ.</p>
      <Input className="mt-4" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm khách..." />
      <div className="mt-4 max-h-[320px] space-y-1 overflow-y-auto">
        {shown.map((g) => {
          const on = picked.includes(g.id);
          const disabled = !on && used + seatsOf(g) > free;
          return (
            <div key={g.id} className={cn('flex items-center justify-between rounded-lg px-3 py-2.5', disabled ? 'opacity-40' : 'hover:bg-sage-50')}>
              <Checkbox checked={on} onChange={(v) => !disabled && setPicked(v ? [...picked, g.id] : picked.filter((x) => x !== g.id))}
                label={<span className="text-[12px] text-ink">{g.fullName}</span>} />
              <span className="text-[10px] text-muted">{g.group} · {seatsOf(g)} chỗ</span>
            </div>
          );
        })}
        {shown.length === 0 && <p className="py-6 text-center text-[11px] text-muted">Không còn khách đã xác nhận nào chưa xếp chỗ.</p>}
      </div>
    </Modal>
  );
}

function AddTableModal({ nextNumber, onClose, onSave, busy }: { nextNumber: number; onClose: () => void; onSave: (t: Omit<Table, 'id'>) => void; busy: boolean }) {
  const [f, setF] = useState({ number: nextNumber, label: '', capacity: 10 });
  return (
    <Modal open title="Thêm bàn tiệc" onClose={onClose} width="max-w-[480px]"
      footer={<><Button variant="outline" onClick={onClose}>Hủy</Button><Button loading={busy} onClick={() => onSave(f)}>Thêm bàn</Button></>}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Số bàn"><Input type="number" min={1} value={f.number} onChange={(e) => setF({ ...f, number: Number(e.target.value) })} /></Field>
        <Field label="Số chỗ tối đa"><Input type="number" min={1} max={20} value={f.capacity} onChange={(e) => setF({ ...f, capacity: Number(e.target.value) })} /></Field>
        <Field label="Nhóm / ghi chú" className="sm:col-span-2"><Input value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} placeholder="VD: Gia đình nhà trai" /></Field>
      </div>
    </Modal>
  );
}
