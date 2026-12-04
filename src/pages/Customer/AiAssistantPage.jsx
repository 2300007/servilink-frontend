import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Check, LoaderCircle, Plus, Search, Send, Sparkles, X } from 'lucide-react';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useProviderActions } from '../../hooks/useProviderActions.js';
import { askAssistant } from '../../services/aiService.js';
import { USE_MOCKS } from '../../services/config.js';
import { toFindServices, toProvider } from '../../routes/paths.js';
import { cx } from '../../utils/classNames.js';
import styles from './AiAssistant.module.css';

const WELCOME = 'أهلًا! أنا المساعد الذكي لـ ServiLink. احكيلي المشكلة بالعربي وأنا أساعدك تحدد التصنيف وأقترح مقدمي خدمة مناسبين. القرار النهائي ليك.';
const PROMPTS = ['عندي عطل في السباكة', 'دوّر لي على كهربائي', 'إزاي أطلب خدمة؟', 'إيه الفرق بين الرسالة والطلب؟'];
const CAN = ['يوضّح احتياجك ويحدد التصنيف', 'يقترح مقدمي خدمة ويشرح السبب', 'يشرح إزاي تطلب وتتابع الطلب'];
const CANNOT = ['يضمن الجودة أو السعر أو التوفر', 'يأكد حجز أو يدفع نيابة عنك', 'يشارك بياناتك مع حد'];

let seq = 0;
const nextId = () => `ai${++seq}`;

// 11 AI Assistant (+ State - Loading / Error / No suggestions). Hands off to search or the request form; never books.
export default function AiAssistantPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries, busy]);

  const run = async (question) => {
    setBusy(true);
    setEntries((list) => list.filter((e) => e.kind !== 'error'));
    try {
      const reply = await askAssistant(question);
      setEntries((list) => [...list, { id: nextId(), kind: 'assistant', ...reply }]);
    } catch {
      setEntries((list) => [...list, { id: nextId(), kind: 'error', question }]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  const ask = (question) => {
    const q = question.trim();
    if (!q || busy) return;
    setEntries((list) => [...list, { id: nextId(), kind: 'user', text: q }]);
    setText('');
    run(q);
  };

  const reset = () => {
    setEntries([]);
    setText('');
    inputRef.current?.focus();
  };

  return (
    <div className={styles.layout}>
      <section className={styles.chat} aria-label="المساعد الذكي">
        <header className={styles.head}>
          <span className={styles.botIcon} aria-hidden="true">
            <Sparkles size={22} />
          </span>
          <div className={styles.headText}>
            <h1 className={styles.title}>المساعد الذكي</h1>
            <p className={styles.muted}>عربي أولًا · اقتراحات مساعدة مش ضمان</p>
          </div>
          {entries.length > 0 && (
            <button type="button" className={styles.newChat} onClick={reset}>
              <Plus size={18} aria-hidden="true" />
              محادثة جديدة
            </button>
          )}
        </header>

        <div className={styles.scroller} ref={scrollRef}>
          <ol className={styles.thread} aria-live="polite">
            <li className={styles.botRow}>
              <BotIcon />
              <p className={styles.botBubble}>{WELCOME}</p>
            </li>
            {entries.length === 0 && (
              <li className={styles.prompts}>
                {PROMPTS.map((p) => (
                  <button key={p} type="button" className={styles.prompt} onClick={() => ask(p)}>
                    <Sparkles size={16} aria-hidden="true" />
                    {p}
                  </button>
                ))}
              </li>
            )}
            {entries.map((e) => {
              if (e.kind === 'user')
                return (
                  <li key={e.id} className={styles.userRow}>
                    <p className={styles.userBubble}>{e.text}</p>
                    <Avatar name={user?.name || 'أ'} src={user?.photo} size={32} />
                  </li>
                );
              if (e.kind === 'error')
                return (
                  <li key={e.id} className={styles.botRow}>
                    <BotIcon />
                    <div className={styles.errorBubble} role="alert">
                      <AlertCircle size={18} aria-hidden="true" />
                      تعذّر الحصول على رد. تحقق من الاتصال وحاول مرة أخرى.
                      <Button variant="secondary" size="sm" onClick={() => run(e.question)}>
                        إعادة المحاولة
                      </Button>
                    </div>
                  </li>
                );
              return <AssistantReply key={e.id} reply={e} />;
            })}
            {busy && (
              <li className={styles.botRow}>
                <BotIcon />
                <p className={cx(styles.botBubble, styles.loading)}>
                  <LoaderCircle size={18} className={styles.spin} aria-hidden="true" />
                  المساعد بيجهّز الرد…
                </p>
              </li>
            )}
          </ol>
        </div>

        <form
          className={styles.composer}
          onSubmit={(e) => {
            e.preventDefault();
            ask(text);
          }}
        >
          <input
            ref={inputRef}
            className={styles.input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب سؤالك أو وصف مشكلتك…"
            aria-label="اكتب سؤالك أو وصف مشكلتك"
            maxLength={500}
          />
          <Button type="submit" disabled={!text.trim() || busy} className={styles.send}>
            <Send size={20} aria-hidden="true" className="icon-directional" />
            <span className={styles.sendLabel}>إرسال</span>
          </Button>
        </form>
      </section>

      <aside className={styles.side} aria-label="حدود المساعد">
        <div className={styles.sideCard}>
          <h2 className={styles.sideTitle}>المساعد يقدر</h2>
          <ul className={styles.sideList}>
            {CAN.map((t) => (
              <li key={t}>
                <Check size={16} className={styles.yes} aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.sideCard}>
          <h2 className={styles.sideTitle}>المساعد ما يقدرش</h2>
          <ul className={styles.sideList}>
            {CANNOT.map((t) => (
              <li key={t}>
                <X size={16} className={styles.no} aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function BotIcon() {
  return (
    <span className={styles.botIconSm} aria-hidden="true">
      <Sparkles size={16} />
    </span>
  );
}

function AssistantReply({ reply }) {
  const actions = useProviderActions();
  return (
    <li className={styles.replyBlock}>
      <div className={styles.botRow}>
        <BotIcon />
        <p className={styles.botBubble}>{reply.text}</p>
      </div>

      {reply.suggestions?.length > 0 && (
        <div className={styles.suggestions}>
          <p className={styles.sugLabel}>
            <Sparkles size={14} aria-hidden="true" /> اقتراحات
          </p>
          <ul className={styles.sugGrid}>
            {reply.suggestions.map((s) => (
              <li key={s.id} className={styles.sugCard}>
                <div className={styles.sugTags}>
                  <span className={styles.tag}>
                    <Sparkles size={13} aria-hidden="true" /> اقتراح المساعد
                  </span>
                  {USE_MOCKS && <span className={styles.demo}>بيانات تجريبية</span>}
                </div>
                <div className={styles.sugHead}>
                  <Avatar name={s.name} size={48} />
                  <div>
                    <p className={styles.sugName}>{s.name}</p>
                    <p className={styles.muted}>
                      {s.categoryName} · {s.area}
                    </p>
                  </div>
                </div>
                <div className={styles.why}>
                  <p className={styles.whyTitle}>ليه الاقتراح ده؟</p>
                  <p>{s.why}</p>
                </div>
                <p className={styles.disclaimer}>الاقتراح لا يضمن الجودة أو السعر أو التوفر — القرار النهائي ليك.</p>
                <div className={styles.sugActions}>
                  <Button to={toProvider(s.id)} variant="secondary" size="sm">
                    عرض الملف
                  </Button>
                  {actions.canAct && (
                    <Button variant="ghost" size="sm" onClick={() => actions.message(s.id)}>
                      راسل
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className={styles.handoff}>
            <Button to={toFindServices({ category: reply.categoryId })} variant="secondary" size="sm">
              شوف كل مقدمي خدمة {reply.categoryName}
            </Button>
            {actions.canAct && (
              <button type="button" className={styles.linkBtn} onClick={() => actions.request(reply.suggestions[0].id)}>
                ابعت طلب خدمة
              </button>
            )}
          </div>
        </div>
      )}

      {reply.noMatch && (
        <div className={styles.handoff}>
          <Button to={toFindServices({ category: reply.categoryId })} variant="secondary" size="sm">
            <Search size={16} aria-hidden="true" />
            ابحث يدويًا
          </Button>
          <Link to={toFindServices({ category: reply.categoryId })} className={styles.linkBtn}>
            غيّر المنطقة
          </Link>
        </div>
      )}
    </li>
  );
}
