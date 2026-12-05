import { Building2, ClipboardList, Globe, Users, Image, Mail, MapPin, MessageCircle, Phone, Star, Wrench } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Badge from '../common/Badge.jsx';
import Button from '../common/Button.jsx';
import Card from '../common/Card.jsx';
import EmptyState from '../common/EmptyState.jsx';
import Stars from '../common/Stars.jsx';
import VerifiedBadge from '../common/VerifiedBadge.jsx';
import { formatNumber, timeAgo } from '../../utils/format.js';
import styles from './ProviderProfileView.module.css';

/*
 * Provider profile body: 05 Provider Profile — Public / M22, reused by 19 Provider Profile — Preview.
 * Companies (05c): `kind: 'company'` adds the «شركة» badge, team, projects and «اطلب عرض سعر».
 * `actions` = { onRequest, onMessage, disabled? } or null (provider viewing). 19 Preview passes disabled: true.
 */
export default function ProviderProfileView({ provider: p, actions }) {
  return (
    <div className={styles.wrap}>
      <section className={styles.hero}>
        <Avatar name={p.name} size={96} />
        <div className={styles.identity}>
          <h1 className={styles.name}>
            {p.name}
            {p.verified && <VerifiedBadge size={24} />}
            {p.kind === 'company' && (
              <Badge tone="teal" icon={Building2}>
                شركة
              </Badge>
            )}
          </h1>
          <p className={styles.meta}>
            <span>
              <Wrench size={16} aria-hidden="true" />
              {p.categoryName}
            </span>
            <span>
              <MapPin size={16} aria-hidden="true" />
              {p.area}
            </span>
            {p.experience ? (
              <span>
                <span className="num">{formatNumber(p.experience)}</span> سنوات خبرة
              </span>
            ) : null}
          </p>
          <div className={styles.rating}>
            {p.reviews ? (
              <>
                <span className={`${styles.score} num`}>{formatNumber(p.rating)}</span>
                <Stars value={p.rating} size={18} />
                <span className={styles.count}>
                  (<span className="num">{formatNumber(p.reviews)}</span> تقييم)
                </span>
              </>
            ) : (
              <span className={styles.count}>
                <Star size={16} aria-hidden="true" /> لم يتم التقييم بعد (<span className="num">0</span> تقييم)
              </span>
            )}
          </div>
          {p.price && <p className={styles.price}>متوسط السعر: {p.price}</p>}
        </div>
        {actions && (
          <div className={styles.actions}>
            <Button variant="cta" size="lg" onClick={actions.onRequest} disabled={actions.disabled} className={styles.requestBtn}>
              <ClipboardList size={20} aria-hidden="true" />
              {p.kind === 'company' ? 'اطلب عرض سعر' : 'اطلب الخدمة'}
            </Button>
            <Button variant="secondary" size="lg" onClick={actions.onMessage} disabled={actions.disabled}>
              <MessageCircle size={20} aria-hidden="true" />
              {p.kind === 'company' ? 'راسل الشركة' : 'راسل'}
            </Button>
          </div>
        )}
      </section>

      <div className={styles.grid}>
        <div className={styles.main}>
          <Card title="نبذة">
            <p className={styles.bio}>{p.bio || 'لم يضف مقدم الخدمة نبذة بعد.'}</p>
          </Card>
          {p.kind === 'company' && (
            <>
              <Card title="بيانات الشركة">
                <ul className={styles.contact}>
                  <ContactRow icon={Building2} label="السجل التجاري" value={<span className="num">{p.commercialReg}</span>} />
                  <ContactRow icon={Users} label="حجم الفريق" value={<span className="num">{formatNumber(p.teamSize)} فرد</span>} />
                  <ContactRow icon={MapPin} label="مناطق التغطية" value={p.workAreasNames?.join('، ') ?? p.area} />
                </ul>
              </Card>
              {p.projects?.length > 0 && (
                <Card title="مشروعات سابقة">
                  <ul className={styles.contact}>
                    {p.projects.map((pr) => (
                      <ContactRow key={pr.title} icon={ClipboardList} label={<span className="num">{pr.year}</span>} value={pr.title} />
                    ))}
                  </ul>
                </Card>
              )}
              {p.team?.length > 0 && (
                <Card title="فريق العمل">
                  <ul className={styles.contact}>
                    {p.team.map((m) => (
                      <li key={m.name} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <Avatar name={m.name} size={36} />
                        <span>
                          <strong>{m.name}</strong> · <span className={styles.muted}>{m.role}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </>
          )}

          <Card title="الخدمات">
            <ul className={styles.services}>
              {p.services.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Card>

          <Card title="معرض الأعمال">
            {p.gallery?.length ? (
              <ul className={styles.gallery}>
                {p.gallery.map((src, i) => (
                  <li key={i} className={styles.photo}>
                    {src ? (
                      <img src={src} alt={`من أعمال ${p.name} ${i + 1}`} />
                    ) : (
                      <span className={styles.photoPlaceholder}>
                        <span className={styles.photoIcon}>
                          <Image size={20} aria-hidden="true" />
                        </span>
                        <span className={styles.photoText}>صورة من أعمال المزوّد</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>لم يضف مقدم الخدمة صورًا بعد.</p>
            )}
          </Card>

          <Card title={p.reviews ? `التقييمات (${formatNumber(p.reviews)})` : 'التقييمات'}>
            {p.reviewList?.length ? (
              <ul className={styles.reviews}>
                {p.reviewList.map((r) => (
                  <li key={r.id} className={styles.review}>
                    <div className={styles.reviewHead}>
                      <span className={styles.reviewer}>{r.customerName}</span>
                      <Stars value={r.stars} size={14} />
                      <span className={styles.reviewTime}>{timeAgo(r.at)}</span>
                    </div>
                    {r.comment && <p>{r.comment}</p>}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Star} title="لا توجد تقييمات بعد" text="تظهر التقييمات هنا من العملاء الذين اكتملت طلباتهم فقط." className={styles.emptyBox} />
            )}
          </Card>
        </div>

        <aside className={styles.side}>
          <Card title="التواصل">
            <ul className={styles.contact}>
              {p.contactVisible ? (
                <>
                  <ContactRow icon={Phone} label="رقم الهاتف" value={<span dir="ltr" className="num">{p.phone}</span>} />
                  {p.email && <ContactRow icon={Mail} label="البريد الإلكتروني" value={<span dir="ltr">{p.email}</span>} />}
                </>
              ) : (
                <ContactRow icon={Phone} label="رقم الهاتف" value={<span className={styles.muted}>يظهر بعد قبول طلبك</span>} />
              )}
              <ContactRow icon={MapPin} label="منطقة الخدمة" value={(p.workAreaNames ?? [p.area]).join('، ')} />
            </ul>
          </Card>

          <Card title="روابط">
            {p.links?.length ? (
              <ul className={styles.contact}>
                {p.links.map((l) => (
                  <ContactRow key={l.url} icon={Globe} label={l.label} value={<a href={l.url} target="_blank" rel="noopener noreferrer nofollow" dir="ltr">{l.url.replace(/^https?:\/\//, '')}</a>} />
                ))}
              </ul>
            ) : (
              <p className={styles.muted}>تظهر الروابط التي يضيفها مقدم الخدمة فقط.</p>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}

function ContactRow({ icon: Icon, label, value }) {
  return (
    <li className={styles.contactRow}>
      <span className={styles.contactIcon} aria-hidden="true">
        <Icon size={18} />
      </span>
      <span>
        <span className={styles.contactLabel}>{label}</span>
        <span className={styles.contactValue}>{value}</span>
      </span>
    </li>
  );
}
