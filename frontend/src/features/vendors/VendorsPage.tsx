// Màn hình 10 · Nhà cung cấp & 11 · Chi tiết nhà cung cấp (BKHNK-104): tra cứu, lọc, lưu yêu thích
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Heart, Search } from 'lucide-react';
import { vendorService } from '../../services';
import { useAsync } from '../../hooks/useAsync';
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, Input, LoadingState, PageHeader, Pagination, Select } from '../../components/ui';
import { Photo } from '../../components/ui/Photo';
import { useToast } from '../../components/ui/Toast';
import { cn } from '../../utils/format';
import type { Vendor } from '../../types';
import { PATHS } from '../../routes/paths';

const PAGE = 6;
/** Lấy giá thấp nhất (triệu) từ chuỗi "4,5 – 8,5 triệu ₫ / bàn" để lọc khoảng giá */
const minPrice = (s: string) => Number((s.match(/[\d.,]+/)?.[0] ?? '0').replace(',', '.'));

export function Vendors() {
  const { data, setData, loading, error, reload } = useAsync(async () => {
    const [vendors, categories, saved] = await Promise.all([vendorService.list(), vendorService.categories(), vendorService.savedIds()]);
    return { vendors, categories, saved };
  });
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<number | null>(null);
  const [price, setPrice] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const [page, setPage] = useState(1);
  const [unsave, setUnsave] = useState<Vendor | null>(null);

  const vendors = data?.vendors ?? [];
  const categories = (data?.categories ?? []).filter((c) => c.active);
  const saved = data?.saved ?? [];
  const catName = (id: number) => categories.find((c) => c.id === id)?.name ?? '';

  const filtered = useMemo(() => vendors.filter((v) =>
    (!cat || v.categoryId === cat) && (!onlySaved || saved.includes(v.id)) &&
    (!price || (price === 'low' ? minPrice(v.priceRange) < 5 : price === 'mid' ? minPrice(v.priceRange) >= 5 && minPrice(v.priceRange) < 15 : minPrice(v.priceRange) >= 15)) &&
    (v.name + ' ' + v.description + ' ' + catName(v.categoryId)).toLowerCase().includes(q.toLowerCase())),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [vendors, cat, q, price, onlySaved, saved]);
  const items = filtered.slice((page - 1) * PAGE, page * PAGE);

  const toggle = async (v: Vendor) => {
    const isSaved = await vendorService.toggleSave(v.id);
    setData((d) => d && { ...d, saved: isSaved ? [...d.saved, v.id] : d.saved.filter((x) => x !== v.id) });
  };

  return (
    <div>
      <PageHeader title="Gặp những người làm nên ngày vui" subtitle="Tìm cảm hứng và những người đồng hành phù hợp với hai bạn."
        actions={<button onClick={() => { setOnlySaved((v) => !v); setPage(1); }}
          className={cn('inline-flex h-10 items-center gap-2 rounded-[7px] px-4 text-[11px] font-medium ring-1', onlySaved ? 'bg-rose-50 text-rose-600 ring-rose/30' : 'bg-white text-ink ring-line')}>
          <Heart size={14} className={onlySaved ? 'fill-rose text-rose' : ''} /> Đã lưu &nbsp;{saved.length}
        </button>} />

      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Tìm nhà cung cấp, dịch vụ..." className="h-[42px] border-line pl-10" />
        </div>
        <Select className="border-line lg:w-[246px]" defaultValue="hcm"><option value="hcm">TP. Hồ Chí Minh</option><option value="hn">Hà Nội</option><option value="dn">Đà Nẵng</option></Select>
        <Select className="border-line lg:w-[186px]" value={price} onChange={(e) => { setPrice(e.target.value); setPage(1); }}>
          <option value="">Khoảng giá</option><option value="low">Dưới 5 triệu</option><option value="mid">5 – 15 triệu</option><option value="high">Từ 15 triệu</option>
        </Select>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {[{ id: null as number | null, name: 'Tất cả' }, ...categories].map((c) => (
          <button key={c.id ?? 'all'} onClick={() => { setCat(c.id); setPage(1); }}
            className={cn('h-10 rounded-lg px-4 text-[11px]', cat === c.id ? 'bg-forest font-medium text-white' : 'bg-white text-muted ring-1 ring-line hover:text-ink')}>
            {c.name}
          </button>
        ))}
        <span className="ml-auto text-[9px] text-muted">{filtered.length} kết quả · Dữ liệu mẫu</span>
      </div>

      <div className="mt-4">
        {loading ? <LoadingState text="Đang tải danh sách nhà cung cấp..." />
          : error ? <ErrorState title="Chưa thể tải nhà cung cấp." onRetry={reload} />
          : filtered.length === 0 ? (
            <EmptyState title="Chưa tìm thấy người phù hợp" message="Thử từ khóa khác hoặc bỏ bớt bộ lọc để xem nhiều lựa chọn hơn."
              action={<Button size="sm" variant="outline" onClick={() => { setQ(''); setCat(null); setPrice(''); setOnlySaved(false); }}>Xóa bộ lọc</Button>} />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((v) => (
                  <Card key={v.id} className="group overflow-hidden">
                    <div className="relative">
                      <Photo src={v.image} alt={v.name} className="h-[164px] w-full" />
                      <button onClick={() => (saved.includes(v.id) ? setUnsave(v) : toggle(v))}
                        className="absolute right-3.5 top-3.5 grid size-8 place-items-center rounded-full bg-white/90" aria-label="Lưu yêu thích">
                        <Heart size={17} className={saved.includes(v.id) ? 'fill-rose text-rose' : 'text-ink'} />
                      </button>
                    </div>
                    <Link to={PATHS.vendorDetail(v.id)} className="block p-4">
                      <p className="text-[10px] text-muted">{catName(v.categoryId)} · {v.district}</p>
                      <p className="mt-2 text-[17px] font-semibold text-ink">{v.name}</p>
                      <p className="mt-3 text-[9px] text-muted">Giá tham khảo</p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <p className="text-[12px] font-medium text-forest">{v.priceRange}</p>
                        <ArrowRight size={17} className="text-forest transition group-hover:translate-x-1" />
                      </div>
                    </Link>
                  </Card>
                ))}
              </div>
              <Pagination page={page} total={filtered.length} pageSize={PAGE} onChange={setPage} label="nhà cung cấp" />
            </>
          )}
      </div>
      <ConfirmDialog open={!!unsave} title="Bỏ lưu nhà cung cấp?" message={<>{unsave?.name} sẽ được xóa<br />khỏi danh sách yêu thích.</>} confirmText="Bỏ lưu"
        onClose={() => setUnsave(null)} onConfirm={async () => { if (unsave) await toggle(unsave); setUnsave(null); }} />
    </div>
  );
}

export function VendorDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { data, setData, loading, error, reload } = useAsync(async () => {
    const [vendor, categories, saved] = await Promise.all([vendorService.get(Number(id)), vendorService.categories(), vendorService.savedIds()]);
    return { vendor, catName: categories.find((c) => c.id === vendor.categoryId)?.name ?? '', saved: saved.includes(vendor.id) };
  }, [id]);
  const [confirm, setConfirm] = useState(false);

  const back = <Link to={PATHS.vendors} className="text-[11px] text-muted hover:text-ink">←&nbsp; Quay lại nhà cung cấp</Link>;
  if (loading) return <div className="space-y-6">{back}<LoadingState text="Đang tải chi tiết nhà cung cấp..." /></div>;
  if (error?.includes('không còn')) return (
    <div className="space-y-6">{back}
      <EmptyState title="Thông tin không còn hiển thị" message="Nhà cung cấp có thể đã tạm ẩn. Hãy khám phá những lựa chọn khác nhé."
        action={<Button size="sm" variant="outline" onClick={() => nav(PATHS.vendors)}>Về danh sách</Button>} />
    </div>
  );
  if (error || !data) return <div className="space-y-6">{back}<ErrorState title="Chưa thể tải thông tin chi tiết." onRetry={reload} /></div>;
  const { vendor: v, catName, saved } = data;

  const toggle = async () => {
    const s = await vendorService.toggleSave(v.id);
    setData({ ...data, saved: s });
    toast(s ? 'Đã lưu vào danh sách yêu thích.' : 'Đã bỏ lưu.');
  };

  return (
    <div>
      {back}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-[32px] text-ink md:text-[36px]">{v.name}</h1>
          <p className="mt-2 text-[11px] text-muted">{catName} &nbsp;·&nbsp; {v.district}, TP. Hồ Chí Minh</p>
        </div>
        <button onClick={() => (saved ? setConfirm(true) : toggle())}
          className={cn('inline-flex h-10 items-center gap-2 rounded-[7px] px-4 text-[11px] font-medium ring-1', saved ? 'bg-rose-50 text-rose-600 ring-rose/30' : 'bg-white text-ink ring-line')}>
          <Heart size={14} className={saved ? 'fill-rose text-rose' : ''} /> {saved ? 'Đã lưu' : 'Lưu yêu thích'}
        </button>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[730px_1fr]">
        <Photo src={v.image} alt="Không gian sảnh tiệc" className="h-[240px] w-full rounded-xl md:h-[310px]" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          <Photo src={v.image?.replace('.jpg', '-2.jpg')} alt="Không gian bàn tiệc" className="h-[147px] w-full rounded-xl" />
          <Photo src={v.image?.replace('.jpg', '-3.jpg')} alt="Chi tiết trang trí" className="h-[147px] w-full rounded-xl" />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[730px_1fr]">
        <Card className="p-6">
          <p className="text-[18px] font-semibold text-ink">Một không gian cho ngày trọn vẹn</p>
          <p className="mt-5 text-[12px] leading-relaxed text-muted">{v.description}</p>
          <p className="mt-6 text-[10px] text-muted">Sảnh linh hoạt &nbsp;·&nbsp; Bãi đỗ xe &nbsp;·&nbsp; Âm thanh ánh sáng</p>
          <div className="my-6 h-px bg-line" />
          <p className="text-[17px] font-semibold text-ink">Bảng giá tham khảo</p>
          <ul className="mt-5 space-y-5">
            {(v.packages ?? [{ name: 'Giá tham khảo', price: v.priceRange }]).map((p) => (
              <li key={p.name} className="flex justify-between text-[12px]">
                <span className="text-ink-soft">{p.name}</span><span className="font-semibold text-forest">{p.price}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[9px] text-subtle">Giá có thể thay đổi theo thời điểm và nhu cầu thực tế.</p>
        </Card>

        <Card className="p-6">
          <p className="text-[18px] font-semibold text-ink">Kết nối trực tiếp</p>
          <Info label="ĐIỆN THOẠI"><a href={`tel:${v.phone}`} className="text-[16px] font-semibold text-ink">{v.phone}</a></Info>
          <Info label="EMAIL"><a href={`mailto:${v.email}`} className="text-[12px] text-ink">{v.email}</a></Info>
          <Info label="ĐỊA CHỈ"><p className="text-[12px] leading-relaxed text-ink">{v.address}</p></Info>
          <div className="mt-8 rounded-lg bg-sage-50 p-4">
            <p className="text-[10px] font-medium text-forest">Thông tin minh họa từ bộ dữ liệu mẫu.</p>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">Vui lòng liên hệ nhà cung cấp để xác nhận chi tiết và báo giá chính xác.</p>
          </div>
        </Card>
      </div>
      <ConfirmDialog open={confirm} title="Bỏ lưu nhà cung cấp?" message={<>{v.name} sẽ được xóa<br />khỏi danh sách yêu thích.</>} confirmText="Bỏ lưu"
        onClose={() => setConfirm(false)} onConfirm={async () => { await toggle(); setConfirm(false); }} />
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="mt-6"><p className="text-[9px] font-medium tracking-wide text-muted">{label}</p><div className="mt-2">{children}</div></div>;
}
