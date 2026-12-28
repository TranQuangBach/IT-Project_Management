// Màn hình 07 · Khách mời (BKHNK-103): danh sách, lọc nhóm / RSVP, Plus One, nhập Excel  (+ 20 · Mobile — Khách mời)
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Minus, MoreHorizontal, Plus, Search, Upload } from 'lucide-react';
import { guestService } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import {
  Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, Input, LoadingState, Modal, Notice, PageHeader, Pagination, Select, UnderlineTabs,
} from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { cn } from '../../utils/format';
import { downloadCsv, parseCsv } from '../../utils/csv';
import readXlsxFile from 'read-excel-file';
import type { Guest, GuestGroup, Rsvp } from '../../types';
import { PATHS } from '../../routes/paths';

export const RSVP_LABEL: Record<Rsvp, string> = { confirmed: 'Xác nhận', pending: 'Chờ phản hồi', declined: 'Từ chối' };
const RSVP_STYLE: Record<Rsvp, string> = {
  confirmed: 'bg-done-bg text-done', pending: 'bg-doing-bg text-doing', declined: 'bg-danger-bg text-danger',
};
const GROUPS: GuestGroup[] = ['Nhà trai', 'Nhà gái', 'Bạn bè'];
const PAGE = 7;

export default function Guests() {
  const nav = useNavigate();
  const toast = useToast();
  const { data, setData, loading, error, reload } = useAsync(guestService.list);
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<'' | GuestGroup>('');
  const [rsvp, setRsvp] = useState<'' | Rsvp>('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Partial<Guest> | null>(null);
  const [deleting, setDeleting] = useState<Guest | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const list = data ?? [];
  const n = (r: Rsvp) => list.filter((g) => g.rsvp === r).length;
  const pct = (x: number) => (list.length ? Math.round((x / list.length) * 100) : 0);

  const filtered = useMemo(() => list.filter((g) =>
    (!group || g.group === group) && (!rsvp || g.rsvp === rsvp) &&
    (g.fullName.toLowerCase().includes(q.toLowerCase()) || g.phone.replace(/\s/g, '').includes(q.replace(/\s/g, '')))),
  [list, group, rsvp, q]);
  const pageItems = filtered.slice((page - 1) * PAGE, page * PAGE);

  const changeRsvp = async (g: Guest, r: Rsvp) => {
    setData(list.map((x) => (x.id === g.id ? { ...x, rsvp: r, tableId: r === 'confirmed' ? x.tableId : null } : x)));
    await guestService.update(g.id, { rsvp: r }).catch(() => { toast('Không thể cập nhật RSVP', 'error'); reload(); });
  };

  const save = async (g: Partial<Guest>) => {
    setBusy(true);
    try {
      if (g.id) { const u = await guestService.update(g.id, g); setData(list.map((x) => (x.id === u.id ? u : x))); toast('Đã lưu thay đổi.'); }
      else { const c = await guestService.create(g as Omit<Guest, 'id' | 'tableId'>); setData([c, ...list]); toast('Đã thêm khách mời.'); }
      setEditing(null);
    } catch (e) { toast(e instanceof Error ? e.message : 'Lưu thất bại', 'error'); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try { await guestService.remove(deleting.id); setData(list.filter((x) => x.id !== deleting.id)); toast('Đã xóa khách mời.'); setDeleting(null); }
    catch (e) { toast(e instanceof Error ? e.message : 'Xóa thất bại', 'error'); }
    finally { setBusy(false); }
  };

  // Nhập danh sách từ file Excel (.xlsx) hoặc CSV. Cột: Họ tên | Số điện thoại | Nhóm | Số người đi kèm
  const importFile = async (file: File) => {
    try {
      const rows: string[][] = /\.xlsx$/i.test(file.name)
        ? (await readXlsxFile(file)).map((r) => r.map((c) => (c == null ? '' : String(c).trim())))
        : parseCsv(await file.text());
      const body = rows[0]?.[0]?.toLowerCase().includes('tên') ? rows.slice(1) : rows;
      const guests = body.filter((r) => r[0]).map((r) => ({
        fullName: r[0], phone: r[1] ?? '',
        group: (GROUPS.find((x) => x.toLowerCase() === (r[2] ?? '').toLowerCase()) ?? 'Bạn bè') as GuestGroup,
        companions: Math.max(0, Math.min(20, Number(r[3]) || 0)), rsvp: 'pending' as Rsvp,
      }));
      if (!guests.length) return toast('File chưa có dữ liệu. Cột đầu tiên phải là họ tên khách.', 'error');
      const { count, skipped } = await guestService.importMany(guests);
      toast(skipped ? `Đã nhập ${count} khách mời, bỏ qua ${skipped} dòng lỗi.` : `Đã nhập ${count} khách mời.`);
      reload();
    } catch (e) {
      toast(e instanceof Error && e.message ? e.message : 'Không đọc được file. Hãy dùng file .xlsx hoặc .csv.', 'error');
    }
  };

  const exportCsv = () => downloadCsv('khach-moi.csv', ['Họ tên', 'Số điện thoại', 'Nhóm', 'Đi kèm', 'RSVP'],
    filtered.map((g) => [g.fullName, g.phone, g.group, g.companions, RSVP_LABEL[g.rsvp]]));

  return (
    <div>
      <PageHeader
        title="Những người mình thương"
        subtitle="Quản lý lời mời, phản hồi và chỗ ngồi cho ngày chung đôi."
        actions={<>
          <input ref={fileRef} type="file" accept=".xlsx,.csv" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importFile(f); e.target.value = ''; }} />
          <Button variant="outline" onClick={() => fileRef.current?.click()} title="File .xlsx hoặc .csv, các cột: Họ tên | Số điện thoại | Nhóm (Nhà trai/Nhà gái/Bạn bè) | Số người đi kèm"><Upload size={14} /> Nhập Excel</Button>
          <Button onClick={() => setEditing({ group: 'Nhà trai', companions: 0, rsvp: 'pending' })}><Plus size={15} /> Thêm khách mời</Button>
        </>}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
        <StatCard title="Tổng khách mời" value={list.length} note="Tất cả nhóm khách" />
        <StatCard title="Đã xác nhận" value={n('confirmed')} note={`${pct(n('confirmed'))}% tổng lời mời`} />
        <StatCard title="Chờ phản hồi" value={n('pending')} note="Gửi lời nhắc thân tình" />
        <StatCard title="Từ chối" value={n('declined')} note={`${pct(n('declined'))}% tổng lời mời`} />
      </div>

      <Card className="mt-6">
        <UnderlineTabs value="list" onChange={(v) => v === 'seat' && nav(PATHS.seating)}
          items={[{ value: 'list', label: 'Danh sách khách mời' }, { value: 'seat', label: 'Sơ đồ bàn tiệc' }]} />

        <div className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center">
          <div className="relative lg:w-[403px]">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Tìm theo tên hoặc số điện thoại" className="h-10 border-line pl-10" />
          </div>
          <div className="flex flex-wrap gap-2">
            {(['', ...GROUPS] as const).map((g) => (
              <button key={g || 'all'} onClick={() => { setGroup(g); setPage(1); }}
                className={cn('h-[38px] min-w-[82px] rounded-lg px-4 text-[11px]', group === g ? 'bg-sage-100 font-medium text-forest' : 'bg-white text-muted ring-1 ring-line')}>
                {g || 'Tất cả'}
              </button>
            ))}
          </div>
          <Select value={rsvp} onChange={(e) => { setRsvp(e.target.value as Rsvp | ''); setPage(1); }} className="h-[42px] border-line lg:w-[130px]">
            <option value="">RSVP</option>
            {Object.entries(RSVP_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
          <button onClick={exportCsv} className="grid size-10 place-items-center rounded-lg text-muted hover:bg-sage-50" title="Xuất danh sách"><Download size={17} /></button>
        </div>

        {loading ? <div className="px-5 pb-5"><LoadingState text="Đang tải khách mời..." /></div>
          : error ? <div className="px-5 pb-5"><ErrorState title="Chưa thể tải khách mời." onRetry={reload} /></div>
          : list.length === 0 ? (
            <div className="px-5 pb-5"><EmptyState title="Danh sách đang chờ người thương" message="Thêm khách đầu tiên. Khách mới sẽ mặc định ở trạng thái Chờ phản hồi."
              action={<Button size="sm" variant="outline" onClick={() => setEditing({ group: 'Nhà trai', companions: 0, rsvp: 'pending' })}>Thêm khách mời</Button>} /></div>
          ) : (
            <>
              {/* Bảng — desktop */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[820px] text-left">
                  <thead className="bg-sage-50 text-[9px] font-medium tracking-wide text-muted">
                    <tr><th className="py-4 pl-5">KHÁCH MỜI</th><th>SỐ ĐIỆN THOẠI</th><th>NHÓM</th><th>ĐI KÈM</th><th>RSVP</th><th className="pr-5" /></tr>
                  </thead>
                  <tbody className="text-[11px]">
                    {pageItems.map((g) => (
                      <tr key={g.id} className="border-t border-line-soft">
                        <td className="py-4 pl-5 font-medium text-ink-soft">{g.fullName}</td>
                        <td className="text-muted">{g.phone}</td>
                        <td className="text-muted">{g.group}</td>
                        <td className="text-muted">{g.companions} người</td>
                        <td><RsvpSelect value={g.rsvp} onChange={(r) => changeRsvp(g, r)} /></td>
                        <td className="pr-5 text-right">
                          <button onClick={() => setEditing(g)} className="mr-5 text-forest hover:underline">Sửa</button>
                          <button onClick={() => setDeleting(g)} className="text-rose-600 hover:underline">Xóa</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Thẻ — mobile */}
              <div className="space-y-3 px-4 md:hidden">
                {pageItems.map((g) => (
                  <div key={g.id} className="rounded-xl border border-line p-3.5">
                    <div className="flex justify-between">
                      <p className="text-[13px] font-medium text-ink">{g.fullName}</p>
                      <button onClick={() => setEditing(g)} className="text-muted"><MoreHorizontal size={18} /></button>
                    </div>
                    <p className="mt-2 text-[11px] text-muted">{g.phone}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] text-muted">{g.group} · {g.companions ? `+${g.companions} người` : 'Không đi kèm'}</span>
                      <RsvpSelect value={g.rsvp} onChange={(r) => changeRsvp(g, r)} />
                    </div>
                  </div>
                ))}
              </div>
              <Pagination page={page} total={filtered.length} pageSize={PAGE} onChange={setPage} label="khách mời" />
            </>
          )}
      </Card>

      {editing && <GuestModal key={editing.id ?? 'new'} guest={editing} busy={busy} onClose={() => setEditing(null)} onSave={save}
        onDelete={editing.id ? () => { setDeleting(editing as Guest); setEditing(null); } : undefined} />}
      <ConfirmDialog open={!!deleting} title="Xóa khách mời này?" loading={busy}
        message={<>{deleting?.fullName} và thông tin đi kèm<br />sẽ bị xóa khỏi danh sách.</>}
        confirmText="Xóa khách mời" onClose={() => setDeleting(null)} onConfirm={remove} />
    </div>
  );
}

function StatCard({ title, value, note }: { title: string; value: number; note: string }) {
  return (
    <Card className="p-4 md:p-5">
      <p className="text-[11px] text-muted">{title}</p>
      <p className="mt-3 flex flex-col gap-1 md:flex-row md:items-end md:gap-4">
        <span className="text-[26px] font-semibold leading-none text-ink md:text-[32px]">{value}</span>
        <span className="text-[9px] text-subtle">{note}</span>
      </p>
    </Card>
  );
}

function RsvpSelect({ value, onChange }: { value: Rsvp; onChange: (r: Rsvp) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as Rsvp)}
      className={cn('h-[26px] w-[125px] cursor-pointer rounded-md px-2 text-[10px] font-medium outline-none md:w-[137px]', RSVP_STYLE[value])}>
      {Object.entries(RSVP_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}

function GuestModal({ guest, onClose, onSave, onDelete, busy }: {
  guest: Partial<Guest>; onClose: () => void; onSave: (g: Partial<Guest>) => void; onDelete?: () => void; busy: boolean;
}) {
  const [f, setF] = useState<Partial<Guest>>(guest);
  const [err, setErr] = useState<string | null>(null);
  return (
    <Modal open title={guest.id ? 'Sửa khách mời' : 'Thêm khách mời'} onClose={onClose}
      footer={<>
        {onDelete && <Button variant="ghost" className="mr-auto text-rose-600" onClick={onDelete}>Xóa</Button>}
        <Button variant="outline" onClick={onClose}>Hủy</Button>
        <Button className="w-[185px]" loading={busy} onClick={() => {
          if (!f.fullName?.trim()) return setErr('Vui lòng nhập họ và tên.');
          onSave({ ...f, fullName: f.fullName.trim() });
        }}>{guest.id ? 'Lưu thay đổi' : 'Thêm khách mời'}</Button>
      </>}>
      <div className="space-y-6">
        <Field label="Họ và tên *" error={err}>
          <Input value={f.fullName ?? ''} onChange={(e) => setF({ ...f, fullName: e.target.value })} placeholder="Nhập tên khách mời" invalid={!!err} />
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Số điện thoại">
            <Input value={f.phone ?? ''} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="Nhập số điện thoại" />
          </Field>
          <Field label="Nhóm khách">
            <Select value={f.group} onChange={(e) => setF({ ...f, group: e.target.value as GuestGroup })}>
              {GROUPS.map((g) => <option key={g}>{g}</option>)}
            </Select>
          </Field>
          <Field label="Số người đi kèm">
            <div className="flex h-11 items-center justify-between rounded-[7px] border border-field px-3.5">
              <span className="text-[12px]">{f.companions ?? 0}</span>
              <div className="flex gap-1">
                <button type="button" className="grid size-7 place-items-center rounded hover:bg-sage-50" onClick={() => setF({ ...f, companions: Math.max(0, (f.companions ?? 0) - 1) })}><Minus size={14} /></button>
                <button type="button" className="grid size-7 place-items-center rounded hover:bg-sage-50" onClick={() => setF({ ...f, companions: Math.min(9, (f.companions ?? 0) + 1) })}><Plus size={14} /></button>
              </div>
            </div>
          </Field>
          <Field label="Trạng thái RSVP">
            <Select value={f.rsvp} onChange={(e) => setF({ ...f, rsvp: e.target.value as Rsvp })}>
              {Object.entries(RSVP_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </Field>
        </div>
        {!guest.id && <Notice>Khách mới mặc định Chờ phản hồi. Có thể đổi trong danh sách bất cứ lúc nào.</Notice>}
      </div>
    </Modal>
  );
}
