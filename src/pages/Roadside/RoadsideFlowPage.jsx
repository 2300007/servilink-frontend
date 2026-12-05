import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, LocateFixed, MapPin, PhoneCall, SearchX, Star } from 'lucide-react';
import Page from '../../components/common/Page.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import Alert from '../../components/common/Alert.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonCards } from '../../components/common/States.jsx';
import TextField from '../../components/forms/TextField.jsx';
import { ROADSIDE_PROBLEMS, findRoadsideProviders, sendRoadsideRequest } from '../../services/expansionService.js';
import { toRoadsideTrack } from '../../routes/paths.js';
import { formatNumber } from '../../utils/format.js';
import { cx } from '../../utils/classNames.js';
import { PROBLEM_ICON, range } from './roadsideMeta.js';
import x from '../Expansion.module.css';

const STEPS = ['problem', 'location', 'details', 'providers', 'confirm'];
const TITLES = {
  problem: 'إيه المشكلة؟',
  location: 'إنت فين دلوقتي؟',
  details: 'تفاصيل المشكلة',
  providers: 'مقدمو خدمة قريبين منك',
  confirm: 'تأكيد الطلب',
};

/*
 * 40 → 42 → 43 → 44 → 45 in one page (state kept between steps), then 46 Tracking.
 * Demo states: ?demo=denied (42 Location Denied), ?demo=none (44 No Providers), ?demo=error (45 Error).
 */
export default function RoadsideFlowPage() {
  const [params] = useSearchParams();
  const demo = params.get('demo');
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({ problem: '', location: '', car: '', notes: '', providerId: '' });
  const [located, setLocated] = useState(false);
  const [denied, setDenied] = useState(false);
  const [list, setList] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setDraft((d) => ({ ...d, [k]: e?.target ? e.target.value : e }));
  const key = STEPS[step];
  const back = () => (step ? setStep(step - 1) : navigate(-1));

  const locate = () => {
    if (demo === 'denied') return setDenied(true);
    setDenied(false);
    setLocated(true);
    setDraft((d) => ({ ...d, location: d.location || 'طريق مصر الإسكندرية الصحراوي، الكيلو 28' }));
  };
  const toProviders = () => {
    setStep(3);
    setList(null);
    findRoadsideProviders({ demo }).then(setList);
  };
  const send = async () => {
    setSending(true);
    setError('');
    try {
      const req = await sendRoadsideRequest({ ...draft, demo });
      navigate(toRoadsideTrack(req.id));
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };
  const problem = ROADSIDE_PROBLEMS.find((p) => p.id === draft.problem);
  const provider = list?.find((p) => p.id === draft.providerId);

  return (
    <Page title="المساعدة على الطريق" subtitle={TITLES[key]}>
      <ol className={x.steps} aria-label={`الخطوة ${step + 1} من ${STEPS.length}`}>
        {STEPS.map((s, i) => <li key={s} className={cx(i <= step && x.on)} />)}
      </ol>
      <Alert tone="danger" title="في حالة طوارئ أو حادثة">
        اتصل بالإسعاف <span className="num">123</span> أو النجدة <span className="num">122</span> الأول.
      </Alert>

      {key === 'problem' && (
        <div className={x.grid3}>
          {ROADSIDE_PROBLEMS.map((p) => {
            const Icon = PROBLEM_ICON[p.icon];
            return (
              <button key={p.id} type="button" className={cx(x.tile, draft.problem === p.id && x.tileOn)} aria-pressed={draft.problem === p.id} onClick={() => set('problem')(p.id)}>
                <span className={x.tileIcon}><Icon size={24} aria-hidden="true" /></span>
                <h3>{p.label}</h3>
                <p>{p.text}</p>
              </button>
            );
          })}
        </div>
      )}

      {key === 'location' && (
        <Card>
          {denied ? (
            <EmptyState icon={MapPin} title="مش قادرين نوصل لموقعك" text="فعّل إذن الموقع من إعدادات المتصفح، أو اكتب العنوان بنفسك.">
              <Button variant="primary" onClick={() => { setDenied(false); setLocated(true); }}>اكتب العنوان</Button>
            </EmptyState>
          ) : (
            <div className={x.post}>
              <div className={x.map}>
                <MapPin size={40} aria-hidden="true" />
              </div>
              <Button variant="secondary" onClick={locate}>
                <LocateFixed size={18} aria-hidden="true" /> استخدم موقعي الحالي
              </Button>
              <TextField label="العنوان أو أقرب علامة" value={draft.location} onChange={set('location')} placeholder="مثال: الطريق الدائري، مخرج المعادي" />
              {located && <p className={x.muted}>اتأكد إن العنوان صح قبل ما تكمّل.</p>}
            </div>
          )}
        </Card>
      )}

      {key === 'details' && (
        <Card>
          <div className={x.post}>
            <TextField label="العربية (النوع والموديل واللون)" value={draft.car} onChange={set('car')} placeholder="مثال: هيونداي إلنترا 2019 — فضي" />
            <TextField label="وصف المشكلة (اختياري)" multiline value={draft.notes} onChange={set('notes')} placeholder="إيه اللي حصل بالظبط؟" />
          </div>
        </Card>
      )}

      {key === 'providers' &&
        (!list ? (
          <SkeletonCards count={3} lines={2} />
        ) : list.length === 0 ? (
          <EmptyState icon={SearchX} title="مفيش مقدمين خدمة متاحين قريب منك دلوقتي" text="جرّب تاني بعد دقايق، أو اتصل بخط المساعدة.">
            <Button variant="primary" onClick={toProviders}>إعادة المحاولة</Button>
          </EmptyState>
        ) : (
          <div className={x.post}>
            {list.map((p) => (
              <button key={p.id} type="button" disabled={!p.available} className={cx(x.tile, draft.providerId === p.id && x.tileOn)} onClick={() => set('providerId')(p.id)} style={p.available ? undefined : { opacity: 0.55, cursor: 'not-allowed' }}>
                <div className={x.between}>
                  <h3>{p.name}</h3>
                  <div className={x.row}>
                    {p.kind === 'company' && <Badge tone="teal">شركة</Badge>}
                    {!p.available && <Badge tone="neutral">مشغول</Badge>}
                  </div>
                </div>
                <p>
                  <Star size={14} aria-hidden="true" /> <span className="num">{p.rating}</span> (<span className="num">{formatNumber(p.reviews)}</span>) · على بُعد <span className="num">{p.distanceKm}</span> كم
                </p>
                <div className={x.row}>
                  <span>الوصول خلال <span className="num">{range(p.etaMin, 'دقيقة')}</span> (تقديري)</span>
                  <span>التكلفة <span className="num">{range(p.cost, 'جنيه')}</span> (تقديري)</span>
                </div>
              </button>
            ))}
          </div>
        ))}

      {key === 'confirm' && (
        <Card title="راجع طلبك">
          <dl className={x.list} style={{ margin: 0 }}>
            {[
              ['المشكلة', problem?.label],
              ['المكان', draft.location],
              ['العربية', draft.car || '—'],
              ['مقدم الخدمة', provider?.name],
              ['الوصول (تقديري)', range(provider?.etaMin, 'دقيقة')],
              ['التكلفة (تقديري)', range(provider?.cost, 'جنيه')],
            ].map(([k, v]) => (
              <div key={k} className={x.between} style={{ padding: '10px 0', borderBottom: '1px solid var(--color-line)' }}>
                <dt className={x.muted}>{k}</dt>
                <dd style={{ margin: 0 }}>{v}</dd>
              </div>
            ))}
          </dl>
          <p className={x.note}>السعر النهائي بيتحدد مع مقدم الخدمة بعد ما يشوف العربية.</p>
          {error && (
            <Alert tone="danger" title="تعذّر إرسال الطلب">
              {error}
            </Alert>
          )}
        </Card>
      )}

      <div className={x.between}>
        <Button variant="ghost" onClick={back}>
          <ArrowRight size={18} className="icon-directional" aria-hidden="true" /> رجوع
        </Button>
        {key === 'problem' && <Button variant="cta" disabled={!draft.problem} onClick={() => setStep(1)}>التالي</Button>}
        {key === 'location' && <Button variant="cta" disabled={!draft.location.trim()} onClick={() => setStep(2)}>التالي</Button>}
        {key === 'details' && <Button variant="cta" onClick={toProviders}>دوّر على مقدم خدمة</Button>}
        {key === 'providers' && <Button variant="cta" disabled={!draft.providerId} onClick={() => setStep(4)}>التالي</Button>}
        {key === 'confirm' && (
          <Button variant="cta" loading={sending} onClick={send}>
            <PhoneCall size={18} aria-hidden="true" /> {error ? 'إعادة المحاولة' : 'أرسل الطلب'}
          </Button>
        )}
      </div>
    </Page>
  );
}
