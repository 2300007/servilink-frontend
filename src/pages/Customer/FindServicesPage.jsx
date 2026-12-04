import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Info, Search, SlidersHorizontal, X } from 'lucide-react';
import Container from '../../components/layout/Container.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import Select from '../../components/forms/Select.jsx';
import ProviderResultCard from '../../components/providers/ProviderResultCard.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useProviderActions } from '../../hooks/useProviderActions.js';
import { getCategories, getLocationOptions, searchProviders } from '../../services/catalogService.js';
import { PATHS } from '../../routes/paths.js';
import { cx } from '../../utils/classNames.js';
import { formatNumber } from '../../utils/format.js';
import styles from './FindServices.module.css';

/*
 * 04 Find Services / M21 (+ States: Loading, Error, No results; M Sheet - تصفية النتائج).
 * Filters live in the URL (?q, category, area, sort, rating) so results can be shared and survive reloads.
 */
const SORTS = [
  { value: 'relevance', label: 'الأكثر صلة' },
  { value: 'rating', label: 'الأعلى تقييمًا' },
  { value: 'reviews', label: 'الأكثر طلبًا' },
];
const RATINGS = [
  { value: '', label: 'كل التقييمات' },
  { value: '4', label: '+4 نجوم' },
  { value: '4.5', label: '+4.5 نجوم' },
];
const PAGE = 5;
const FILTER_KEYS = ['category', 'area', 'sort', 'rating'];

const readFilters = (params) => ({
  category: params.get('category') ?? '',
  area: params.get('area') ?? '',
  sort: params.get('sort') ?? 'relevance',
  rating: params.get('rating') ?? '',
});

export default function FindServicesPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const filters = readFilters(params);
  const [query, setQuery] = useState(q);
  const [draft, setDraft] = useState(filters);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [retry, setRetry] = useState(0);
  const actions = useProviderActions();

  const categories = useAsync(getCategories, []);
  const locations = useAsync(getLocationOptions, []);
  const key = params.toString();
  const results = useAsync(
    () => searchProviders({ q, categoryId: filters.category, area: filters.area, minRating: filters.rating, sort: filters.sort }),
    [key, retry],
  );

  // Keep the inputs in sync when the URL changes (chips, back button)
  useEffect(() => {
    setQuery(q);
    setDraft(readFilters(params));
    setShown(PAGE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = (next) => {
    const merged = { q, ...filters, ...next };
    const clean = Object.fromEntries(Object.entries(merged).filter(([k, v]) => v && !(k === 'sort' && v === 'relevance')));
    setParams(clean);
  };

  const categoryOptions = useMemo(() => (categories.data ?? []).map((c) => ({ value: c.id, label: c.name })), [categories.data]);
  const areaLabel = (id) => locations.data?.flatMap((g) => g.options).find((o) => o.value === id)?.label ?? id;
  const categoryLabel = (id) => categoryOptions.find((c) => c.value === id)?.label ?? id;

  const chips = [
    q && { key: 'q', label: q },
    filters.category && { key: 'category', label: categoryLabel(filters.category) },
    filters.area && { key: 'area', label: areaLabel(filters.area) },
    filters.rating && { key: 'rating', label: RATINGS.find((r) => r.value === filters.rating)?.label },
    filters.sort !== 'relevance' && { key: 'sort', label: SORTS.find((s) => s.value === filters.sort)?.label },
  ].filter(Boolean);

  const clearAll = () => {
    setQuery('');
    setParams({});
  };

  const list = results.data ?? [];

  const filterFields = (
    <>
      <Select label="التصنيف" placeholder="كل التصنيفات" options={categoryOptions} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
      <Select label="منطقة الخدمة" placeholder="اختر المدينة / الحي" options={locations.data ?? []} value={draft.area} onChange={(e) => setDraft({ ...draft, area: e.target.value })} />
      <PillGroup label="الترتيب" options={SORTS} value={draft.sort} onChange={(sort) => setDraft({ ...draft, sort })} />
      <div>
        <PillGroup label="التقييم" options={RATINGS} value={draft.rating} onChange={(rating) => setDraft({ ...draft, rating })} />
        <p className={styles.note}>يعتمد على تقييمات العملاء الفعلية فقط</p>
      </div>
    </>
  );

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <Container>
          <h1 className={styles.title}>ابحث عن خدمة</h1>
          <p className={styles.subtitle}>قارن بين مقدمي الخدمات في منطقتك، وافتح الملف الشخصي قبل ما تراسل أو تطلب.</p>
          <div className={styles.searchRow}>
            <form
              className={styles.search}
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                update({ q: query.trim() });
              }}
            >
              <Search size={20} className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                className={styles.searchInput}
                placeholder="ابحث عن خدمة أو مقدم خدمة (مثال: سباكة)"
                aria-label="ابحث عن خدمة"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Button type="submit" variant="cta" className={styles.searchBtn}>
                <Search size={18} aria-hidden="true" />
                ابحث
              </Button>
            </form>
            <button type="button" className={styles.filterBtn} aria-label="تصفية النتائج" onClick={() => setSheetOpen(true)}>
              <SlidersHorizontal size={22} aria-hidden="true" />
              {chips.some((c) => c.key !== 'q') && <span className={styles.filterDot} aria-hidden="true" />}
            </button>
          </div>

          {/* M21: category chips under the search */}
          <div className={styles.catChips} role="group" aria-label="التصنيفات">
            {[{ value: '', label: 'الكل' }, ...categoryOptions].map((c) => (
              <button
                key={c.value || 'all'}
                type="button"
                className={cx(styles.catChip, filters.category === c.value && styles.catChipActive)}
                aria-pressed={filters.category === c.value}
                onClick={() => update({ category: c.value })}
              >
                {c.label}
              </button>
            ))}
          </div>
        </Container>
      </section>

      <Container>
        <div className={styles.layout}>
          <aside className={styles.sidebar} aria-label="تصفية النتائج">
            <Card>
              <div className={styles.sideHead}>
                <h2 className={styles.sideTitle}>
                  <Filter size={20} aria-hidden="true" />
                  تصفية النتائج
                </h2>
                <button type="button" className={styles.linkBtn} onClick={clearAll}>
                  مسح الكل
                </button>
              </div>
              <form
                className={styles.filters}
                onSubmit={(e) => {
                  e.preventDefault();
                  update(draft);
                }}
              >
                {filterFields}
                <Button type="submit" variant="primary" size="lg" block>
                  تطبيق الفلاتر
                </Button>
              </form>
            </Card>
          </aside>

          <section className={styles.results} aria-live="polite" aria-busy={results.loading}>
            <div className={styles.resultsHead}>
              <h2 className={styles.count}>
                {results.loading ? 'جاري البحث…' : (
                  <>
                    <span className="num">{formatNumber(list.length)}</span> {list.length === 1 ? 'نتيجة' : 'نتائج'}
                    <span className={styles.mobileOnly}> · مرتّبة حسب {SORTS.find((s) => s.value === filters.sort)?.label}</span>
                  </>
                )}
              </h2>
              <p className={styles.hint}>
                <Info size={16} aria-hidden="true" />
                اضغط على صورة مقدم الخدمة أو اسمه لعرض ملفه الشخصي
              </p>
            </div>

            {chips.length > 0 && (
              <div className={styles.chips}>
                <span className={styles.chipsLabel}>الفلاتر المطبّقة:</span>
                {chips.map((c) => (
                  <button key={c.key} type="button" className={styles.chip} onClick={() => update({ [c.key]: c.key === 'sort' ? 'relevance' : '' })} aria-label={`إزالة ${c.label}`}>
                    <X size={16} aria-hidden="true" />
                    {c.label}
                  </button>
                ))}
                <button type="button" className={styles.linkBtn} onClick={clearAll}>
                  مسح الكل
                </button>
              </div>
            )}

            {results.error ? (
              <ErrorState title="تعذّر تحميل النتائج" text="تحقق من الاتصال بالإنترنت وحاول مرة أخرى. الفلاتر اللي اخترتها محفوظة." onRetry={() => setRetry((n) => n + 1)} />
            ) : results.loading ? (
              <SkeletonCards count={3} />
            ) : list.length === 0 ? (
              <Card>
                <EmptyState icon={Search} title="مفيش نتائج مطابقة" text="جرّب تشيل فلتر أو تغيّر المنطقة، أو اوصف مشكلتك للمساعد الذكي.">
                  <Button onClick={clearAll}>مسح الفلاتر</Button>
                  <Button to={PATHS.aiAssistant} variant="secondary">
                    اسأل المساعد الذكي
                  </Button>
                </EmptyState>
              </Card>
            ) : (
              <>
                <div className={styles.list}>
                  {list.slice(0, shown).map((p) => (
                    <ProviderResultCard key={p.id} provider={p} canAct={actions.canAct} onMessage={actions.message} onRequest={actions.request} />
                  ))}
                </div>
                {shown < list.length && (
                  <Button variant="secondary" className={styles.more} onClick={() => setShown((n) => n + PAGE)}>
                    عرض نتائج أكثر
                  </Button>
                )}
              </>
            )}
          </section>
        </div>
      </Container>

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        draft={draft}
        q={q}
        onClear={() => setDraft({ category: '', area: '', sort: 'relevance', rating: '' })}
        onApply={() => {
          update(draft);
          setSheetOpen(false);
        }}
      >
        {filterFields}
      </FilterSheet>
    </div>
  );
}

function PillGroup({ label, options, value, onChange }) {
  return (
    <fieldset className={styles.pillGroup}>
      <legend className={styles.pillLabel}>{label}</legend>
      <div className={styles.pills}>
        {options.map((o) => (
          <button key={o.value || 'all'} type="button" className={cx(styles.pill, value === o.value && styles.pillActive)} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// M Sheet - تصفية النتائج: the apply button shows the live result count for the draft filters.
function FilterSheet({ open, onClose, draft, q, onClear, onApply, children }) {
  const [count, setCount] = useState(null);
  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    searchProviders({ q, categoryId: draft.category, area: draft.area, minRating: draft.rating, sort: draft.sort }).then((l) => active && setCount(l.length));
    return () => {
      active = false;
    };
  }, [open, q, draft]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="تصفية النتائج"
      footer={
        <div className={styles.sheetActions}>
          <Button variant="secondary" size="lg" onClick={onClear}>
            مسح الكل
          </Button>
          <Button variant="cta" size="lg" className={styles.sheetApply} onClick={onApply}>
            {count == null ? 'عرض النتائج' : `عرض ${formatNumber(count)} ${count === 1 ? 'نتيجة' : 'نتائج'}`}
          </Button>
        </div>
      }
    >
      <div className={styles.filters}>{children}</div>
    </Modal>
  );
}
