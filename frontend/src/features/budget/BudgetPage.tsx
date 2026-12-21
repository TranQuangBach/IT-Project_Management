// Màn hình 09 · Ngân sách (BKHNK-117): danh mục & dự toán, khoản chi, số dư, cảnh báo vượt ngân sách
import { useState } from 'react';
import { Download, MoreHorizontal, Plus } from 'lucide-react';
import { budgetService, planService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import { useAsync } from '../../hooks/useAsync';
import {
  Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, Input, LoadingState, Modal, Notice, PageHeader, Progress, Select,
} from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import { cn, formatDate, formatVND } from '../../utils/format';
import { downloadCsv } from '../../utils/csv';
import type { BudgetCategory, Expense } from '../../types';

const toNum = (s: string) => Number(s.replace(/\D/g, '')) || 0;
const fmtNum = (n: number) => (n ? new Intl.NumberFormat('vi-VN').format(n) : '');

export default function Budget() {
  const { plan, setPlan } = useAuth();
  const toast = useToast();
  const { data, setData, loading, error, reload } = useAsync(async () => {
    const [categories, expenses] = await Promise.all([budgetService.categories(), budgetService.expenses()]);
    return { categories, expenses };
  });
  const [cat, setCat] = useState<number | null>(null);
  const [editing, setEditing] = useState<Partial<Expense> | null>(null);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [adjust, setAdjust] = useState(false);
  const [newCat, setNewCat] = useState<string | null>(null);
  const [planning, setPlanning] = useState<BudgetCategory | null>(null);
  const [busy, setBusy] = useState(false);

  if (!plan) return null;
  const categories = data?.categories ?? [];
  const expenses = data?.expenses ?? [];
  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const left = plan.budget - spent;
  const pct = plan.budget ? Math.round((spent / plan.budget) * 100) : 0;
  const shown = cat ? expenses.filter((e) => e.categoryId === cat) : expenses;
  const catName = (id: number) => categories.find((c) => c.id === id)?.name ?? '—';
  const spentIn = (id: number, list = expenses) => list.filter((e) => e.categoryId === id).reduce((s, e) => s + e.amount, 0);
  const planned = categories.reduce((s, c) => s + (c.planned || 0), 0);
  const overCats = categories.filter((c) => c.planned > 0 && spentIn(c.id) > c.planned);

  const saveExpense = async (e: Partial<Expense>) => {
    setBusy(true);
    try {
      if (e.id) {
        const u = await budgetService.updateExpense(e.id, e);
        setData((d) => d && { ...d, expenses: d.expenses.map((x) => (x.id === u.id ? u : x)) });
      } else {
        const c = await budgetService.createExpense(e as Omit<Expense, 'id'>);
        setData((d) => d && { ...d, expenses: [c, ...d.expenses] });
      }
      const next = [...expenses.filter((x) => x.id !== e.id), e as Expense];
      const after = next.reduce((s, x) => s + x.amount, 0);
      const c = categories.find((x) => x.id === e.categoryId);
      const catAfter = c ? spentIn(c.id, next) : 0;
      if (after > plan.budget) toast(`Đã vượt ngân sách ${formatVND(after - plan.budget)}. Khoản chi vẫn được lưu.`, 'error');
      else if (c && c.planned > 0 && catAfter > c.planned) toast(`Danh mục ${c.name} đã vượt dự toán ${formatVND(catAfter - c.planned)}.`, 'error');
      else toast('Đã lưu khoản chi.');
      setEditing(null);
    } catch (err) { toast(err instanceof Error ? err.message : 'Lưu thất bại', 'error'); }
    finally { setBusy(false); }
  };

  const removeCategory = async (id: number) => {
    setMenu(null);
    try {
      await budgetService.removeCategory(id);
      setData((d) => d && { ...d, categories: d.categories.filter((c) => c.id !== id) });
      if (cat === id) setCat(null);
      toast('Đã xóa danh mục.');
    } catch (e) {
      toast(e instanceof Error ? `Chưa thể xóa danh mục ${catName(id)}. ${e.message}` : 'Xóa thất bại', 'error');
    }
  };

  return (
    <div>
      <PageHeader title="Ngày vui, trong tầm tay" subtitle="Dành ngân sách cho những điều có ý nghĩa với hai bạn."
        actions={<>
          <Button variant="outline" onClick={() => setAdjust(true)}>Điều chỉnh ngân sách</Button>
          <Button onClick={() => setEditing({ categoryId: cat ?? categories[0]?.id, date: new Date().toISOString().slice(0, 10) })}><Plus size={15} /> Thêm khoản chi</Button>
        </>} />

      <Card className="p-6">
        <div className="grid gap-5 sm:grid-cols-3 sm:divide-x sm:divide-line">
          <Big label="NGÂN SÁCH DỰ KIẾN" value={formatVND(plan.budget)} />
          <Big label="ĐÃ CHI THỰC TẾ" value={formatVND(spent)} className="sm:pl-8" />
          <Big label="SỐ DƯ CÒN LẠI" value={formatVND(left)} className={cn('sm:pl-8', left < 0 && 'text-danger')} />
        </div>
        <div className="mt-7"><Progress value={pct} height="h-[7px]" color={pct > 100 ? 'bg-danger' : 'bg-sage-500'} /></div>
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-[11px]">
          <span className="font-medium text-ink-soft">{pct}% ngân sách đã sử dụng</span>
          <span className={left < 0 ? 'text-danger' : 'text-muted'}>{left < 0 ? `Đã vượt ngân sách ${formatVND(-left)}` : 'Bạn vẫn đang trong ngân sách dự kiến'}</span>
        </div>
        {categories.length > 0 && (
          <p className={cn('mt-3 border-t border-line-soft pt-3 text-[10px]', planned > plan.budget ? 'text-danger' : 'text-muted')}>
            Đã chia dự toán cho các danh mục: <span className="font-medium text-ink-soft">{formatVND(planned)}</span>
            {planned > plan.budget ? ` — nhiều hơn ngân sách ${formatVND(planned - plan.budget)}` : planned < plan.budget ? ` · chưa phân bổ ${formatVND(plan.budget - planned)}` : ' · đã phân bổ đủ ngân sách'}
          </p>
        )}
      </Card>

      {left < 0 && <div className="mt-4"><Notice tone="danger" title={`Đã vượt ngân sách ${formatVND(-left)}`}>Số dư: {formatVND(left)}. Khoản chi vẫn được lưu. Hãy cân nhắc điều chỉnh ngân sách hoặc các khoản sắp tới.</Notice></div>}
      {left >= 0 && overCats.length > 0 && (
        <div className="mt-4"><Notice tone="blush" title={`${overCats.length} danh mục đã chi vượt dự toán`}>
          {overCats.map((c) => `${c.name} (vượt ${formatVND(spentIn(c.id) - c.planned)})`).join(' · ')}. Bạn có thể đặt lại dự toán hoặc cân đối các khoản sắp tới.
        </Notice></div>
      )}

      {loading ? <div className="mt-6"><LoadingState text="Đang tải ngân sách..." /></div>
        : error ? <div className="mt-6"><ErrorState title="Chưa thể tải các khoản chi." onRetry={reload} /></div>
        : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[264px_1fr]">
            <Card className="p-3">
              <p className="px-2 pt-2 text-[15px] font-semibold text-ink">Danh mục chi phí</p>
              <div className="mt-4 space-y-1">
                <CatRow active={cat === null} name="Tất cả khoản chi" amount={spent} onClick={() => setCat(null)} />
                {categories.map((c) => (
                  <div key={c.id} className="relative">
                    <CatRow active={cat === c.id} name={c.name} amount={spentIn(c.id)} planned={c.planned} onClick={() => setCat(c.id)}
                      onMenu={() => setMenu(menu === 'c' + c.id ? null : 'c' + c.id)} />
                    {menu === 'c' + c.id && (
                      <div className="absolute right-2 top-11 z-10 w-40 rounded-lg border border-line bg-white p-1 shadow-lg">
                        <button onClick={() => { setMenu(null); setPlanning(c); }} className="w-full rounded-md px-3 py-2 text-left text-[11px] hover:bg-sage-50">{c.planned ? 'Sửa dự toán' : 'Đặt dự toán'}</button>
                        <button onClick={() => removeCategory(c.id)} className="w-full rounded-md px-3 py-2 text-left text-[11px] text-rose-600 hover:bg-rose-50">Xóa danh mục</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {newCat === null ? (
                <button onClick={() => setNewCat('')} className="mt-5 px-3 text-[11px] font-medium text-forest">+ &nbsp;Thêm danh mục</button>
              ) : (
                <form className="mt-4 flex gap-2 px-1" onSubmit={async (e) => {
                  e.preventDefault(); if (!newCat.trim()) return;
                  try {
                    const c = await budgetService.createCategory(newCat.trim());
                    setData((d) => d && { ...d, categories: [...d.categories, c] }); setNewCat(null);
                    setPlanning(c); // mời đặt dự toán ngay cho danh mục mới
                  } catch (err) { toast(err instanceof Error ? err.message : 'Chưa thêm được danh mục', 'error'); }
                }}>
                  <Input autoFocus value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Tên danh mục" className="h-9" />
                  <Button size="sm" className="h-9">Thêm</Button>
                </form>
              )}
              <p className="mt-6 px-3 pb-2 text-[9px] leading-relaxed text-subtle">Bấm ⋯ để đặt dự toán riêng cho từng danh mục. Danh mục có khoản chi không thể xóa.</p>
            </Card>

            <Card>
              <div className="flex items-start justify-between p-5">
                <div>
                  <p className="text-[16px] font-semibold text-ink">Các khoản chi</p>
                  <p className="mt-2 text-[10px] text-muted">{shown.length} khoản chi &nbsp;·&nbsp; {cat ? catName(cat) : 'Tất cả danh mục'}</p>
                </div>
                <Button variant="outline" onClick={() => downloadCsv('bao-cao-ngan-sach.csv', ['Khoản chi', 'Danh mục', 'Ngày chi', 'Thực tế (₫)', 'Ghi chú'],
                  shown.map((e) => [e.name, catName(e.categoryId), formatDate(e.date), e.amount, e.note ?? '']))}><Download size={14} /> Xuất báo cáo</Button>
              </div>
              {shown.length === 0 ? (
                <div className="px-5 pb-5"><EmptyState title="Chưa ghi nhận khoản chi" message="Ghi lại khoản chi đầu tiên để ngân sách luôn trong tầm tay."
                  action={<Button size="sm" variant="outline" onClick={() => setEditing({ categoryId: cat ?? categories[0]?.id, date: new Date().toISOString().slice(0, 10) })}>Thêm khoản chi</Button>} /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left">
                    <thead className="bg-sage-50 text-[9px] font-medium tracking-wide text-muted">
                      <tr><th className="py-4 pl-5">KHOẢN CHI</th><th>DANH MỤC</th><th>NGÀY CHI</th><th>THỰC TẾ</th><th className="w-14" /></tr>
                    </thead>
                    <tbody className="text-[11px]">
                      {shown.map((e) => (
                        <tr key={e.id} className="border-t border-line-soft">
                          <td className="py-4 pl-5 font-medium text-ink-soft">{e.name}</td>
                          <td className="text-muted">{catName(e.categoryId)}</td>
                          <td className="text-muted">{formatDate(e.date)}</td>
                          <td className="font-semibold text-ink">{formatVND(e.amount)}</td>
                          <td className="relative pr-5">
                            <button onClick={() => setMenu(menu === 'e' + e.id ? null : 'e' + e.id)} className="text-muted hover:text-ink"><MoreHorizontal size={18} /></button>
                            {menu === 'e' + e.id && (
                              <div className="absolute right-5 top-10 z-10 w-28 rounded-lg border border-line bg-white p-1 shadow-lg">
                                <button onClick={() => { setMenu(null); setEditing(e); }} className="w-full rounded-md px-3 py-2 text-left hover:bg-sage-50">Sửa</button>
                                <button onClick={() => { setMenu(null); setDeleting(e); }} className="w-full rounded-md px-3 py-2 text-left text-rose-600 hover:bg-rose-50">Xóa</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-sage-50">
                        <td className="py-4 pl-5 text-[12px] font-semibold text-ink" colSpan={3}>Tổng cộng</td>
                        <td className="text-[14px] font-semibold text-ink" colSpan={2}>{formatVND(shown.reduce((s, e) => s + e.amount, 0))}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        )}
      <p className="mt-4 text-right text-[10px] text-muted">Các số tiền được hiển thị bằng Đồng Việt Nam (₫)</p>

      {editing && <ExpenseModal key={editing.id ?? 'new'} expense={editing} categories={categories} busy={busy} onClose={() => setEditing(null)} onSave={saveExpense} />}
      {planning && (
        <PlannedModal category={planning} spent={spentIn(planning.id)} remaining={plan.budget - planned + planning.planned}
          onClose={() => setPlanning(null)}
          onSave={async (c) => {
            try {
              const u = await budgetService.updateCategory(planning.id, c);
              setData((d) => d && { ...d, categories: d.categories.map((x) => (x.id === u.id ? u : x)) });
              setPlanning(null); toast('Đã lưu dự toán danh mục.');
            } catch (err) { toast(err instanceof Error ? err.message : 'Lưu thất bại', 'error'); }
          }} />
      )}
      {adjust && (
        <AdjustModal value={plan.budget} onClose={() => setAdjust(false)} onSave={async (budget) => {
          const p = await planService.update({ budget }); setPlan(p); setAdjust(false); toast('Đã cập nhật ngân sách.');
        }} />
      )}
      <ConfirmDialog open={!!deleting} loading={busy} title="Xóa khoản chi này?"
        message={<>Khoản {deleting && formatVND(deleting.amount)} sẽ bị xóa.<br />Số dư được tính lại ngay.</>}
        confirmText="Xóa khoản chi" onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          setBusy(true);
          try { await budgetService.removeExpense(deleting.id); setData((d) => d && { ...d, expenses: d.expenses.filter((x) => x.id !== deleting.id) }); setDeleting(null); toast('Đã xóa khoản chi.'); }
          finally { setBusy(false); }
        }} />
    </div>
  );
}

function Big({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[9px] font-medium tracking-wide text-muted">{label}</p>
      <p className="mt-3 text-[26px] font-semibold text-ink md:text-[29px]">{value}</p>
    </div>
  );
}

function CatRow({ name, amount, planned, active, onClick, onMenu }: {
  name: string; amount: number; planned?: number; active: boolean; onClick: () => void; onMenu?: () => void;
}) {
  const hasPlan = !!planned && planned > 0;
  const over = hasPlan && amount > planned;
  return (
    <div className={cn('flex items-center rounded-lg px-3 py-3', active ? 'bg-sage-100' : 'hover:bg-sage-50')}>
      <button onClick={onClick} className="min-w-0 flex-1 text-left">
        <p className={cn('text-[12px]', active ? 'font-semibold text-forest' : 'font-medium text-ink-soft')}>{name}</p>
        <p className={cn('mt-1.5 text-[11px]', over ? 'font-medium text-danger' : 'text-muted')}>
          {formatVND(amount)}{hasPlan && <span className="text-subtle"> / {formatVND(planned)}</span>}
        </p>
        {hasPlan && (
          <div className="mt-2 pr-2">
            <Progress value={(amount / planned) * 100} height="h-[4px]" color={over ? 'bg-danger' : 'bg-sage-500'} />
            {over && <p className="mt-1 text-[9px] font-medium text-danger">Vượt dự toán {formatVND(amount - planned)}</p>}
          </div>
        )}
        {planned === 0 && <p className="mt-1 text-[9px] text-subtle">Chưa đặt dự toán</p>}
      </button>
      {onMenu && <button onClick={onMenu} className="self-start text-muted hover:text-ink" aria-label={`Tùy chọn danh mục ${name}`}><MoreHorizontal size={16} /></button>}
    </div>
  );
}

function PlannedModal({ category, spent, remaining, onClose, onSave }: {
  category: BudgetCategory; spent: number; remaining: number; onClose: () => void; onSave: (c: { name: string; planned: number }) => Promise<void>;
}) {
  const [name, setName] = useState(category.name);
  const [text, setText] = useState(fmtNum(category.planned));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const value = toNum(text);
  return (
    <Modal open title={`Dự toán: ${category.name}`} onClose={onClose} width="max-w-[480px]"
      footer={<><Button variant="outline" onClick={onClose}>Hủy</Button>
        <Button loading={busy} onClick={async () => {
          if (!name.trim()) return setError('Vui lòng nhập tên danh mục.');
          setBusy(true); await onSave({ name: name.trim(), planned: value }); setBusy(false);
        }}>Lưu dự toán</Button></>}>
      <div className="space-y-6">
        <Field label="Tên danh mục *" error={error}><Input value={name} onChange={(e) => { setName(e.target.value); setError(''); }} invalid={!!error} /></Field>
        <Field label="Dự toán cho danh mục (₫)" hint={`Có thể dành tối đa ${formatVND(Math.max(remaining, 0))} cho danh mục này mà tổng dự toán vẫn trong ngân sách. Để 0 nếu chưa muốn đặt.`}>
          <Input inputMode="numeric" autoFocus value={text} onChange={(e) => setText(fmtNum(toNum(e.target.value)))} placeholder="150.000.000" />
        </Field>
        <div className="rounded-xl bg-sage-50 px-4 py-3 text-[11px] text-ink-soft">
          Đã chi trong danh mục: <span className="font-semibold">{formatVND(spent)}</span>
          {value > 0 && (spent > value
            ? <span className="text-danger"> — vượt dự toán {formatVND(spent - value)}</span>
            : <span className="text-muted"> — còn {formatVND(value - spent)}</span>)}
          {value > remaining && <p className="mt-1.5 text-danger">Tổng dự toán các danh mục sẽ vượt ngân sách {formatVND(value - remaining)}. Bạn vẫn lưu được.</p>}
        </div>
      </div>
    </Modal>
  );
}

function ExpenseModal({ expense, categories, onClose, onSave, busy }: {
  expense: Partial<Expense>; categories: { id: number; name: string }[]; onClose: () => void; onSave: (e: Partial<Expense>) => void; busy: boolean;
}) {
  const [f, setF] = useState<Partial<Expense>>(expense);
  const [amountText, setAmountText] = useState(fmtNum(expense.amount ?? 0));
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <Modal open title={expense.id ? 'Sửa khoản chi' : 'Thêm khoản chi'} onClose={onClose}
      footer={<><Button variant="outline" onClick={onClose}>Hủy</Button>
        <Button className="w-[185px]" loading={busy} onClick={() => {
          const er: Record<string, string> = {};
          if (!f.name?.trim()) er.name = 'Vui lòng nhập tên khoản chi.';
          if (!f.date) er.date = 'Vui lòng chọn ngày chi.';
          if (toNum(amountText) <= 0) er.amount = 'Số tiền phải lớn hơn 0.';
          setErrors(er);
          if (!Object.keys(er).length) onSave({ ...f, name: f.name!.trim(), amount: toNum(amountText) });
        }}>Lưu khoản chi</Button></>}>
      <div className="space-y-6">
        <Field label="Tên khoản chi *" error={errors.name}><Input value={f.name ?? ''} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Hoa tươi & backdrop" invalid={!!errors.name} /></Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Danh mục *">
            <Select value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: Number(e.target.value) })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Ngày chi *" error={errors.date}><Input type="date" value={f.date ?? ''} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        </div>
        <Field label="Số tiền thực tế (₫) *" error={errors.amount}>
          <Input inputMode="numeric" value={amountText} onChange={(e) => setAmountText(fmtNum(toNum(e.target.value)))} placeholder="28.000.000" invalid={!!errors.amount} />
        </Field>
        <Field label="Ghi chú"><Input value={f.note ?? ''} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Thanh toán đợt 1 theo hợp đồng" /></Field>
        <p className="text-[10px] text-muted">Khoản chi vẫn được lưu nếu vượt ngân sách, kèm cảnh báo để bạn điều chỉnh.</p>
      </div>
    </Modal>
  );
}

function AdjustModal({ value, onClose, onSave }: { value: number; onClose: () => void; onSave: (v: number) => Promise<void> }) {
  const [text, setText] = useState(fmtNum(value));
  const [busy, setBusy] = useState(false);
  return (
    <Modal open title="Điều chỉnh ngân sách" onClose={onClose} width="max-w-[480px]"
      footer={<><Button variant="outline" onClick={onClose}>Hủy</Button><Button loading={busy} onClick={async () => { setBusy(true); await onSave(toNum(text)); }}>Lưu thay đổi</Button></>}>
      <Field label="Ngân sách dự kiến (₫)" hint="Số dư sẽ được tính lại theo ngân sách mới.">
        <Input inputMode="numeric" value={text} onChange={(e) => setText(fmtNum(toNum(e.target.value)))} />
      </Field>
    </Modal>
  );
}
