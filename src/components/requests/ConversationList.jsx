import { Link } from 'react-router-dom';
import { ClipboardList, MessageCircle } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import VerifiedBadge from '../common/VerifiedBadge.jsx';
import { toMessages } from '../../routes/paths.js';
import { formatNumber, timeAgo } from '../../utils/format.js';
import styles from './ConversationList.module.css';

// «محادثات حديثة» (M20) and the chat sidebar list (10 / M31).
export default function ConversationList({ conversations, role, activeId, onSelect }) {
  return (
    <ul className={styles.list}>
      {conversations.map((c) => {
        const content = (
          <>
            <Avatar name={c.otherName} size={48} />
            <span className={styles.body}>
              <span className={styles.name}>
                {c.otherName}
                {c.otherVerified && <VerifiedBadge size={16} />}
              </span>
              {c.requests && (
                <span className={c.requests.length ? styles.chipRequest : styles.chip}>
                  {c.requests.length ? <ClipboardList size={13} aria-hidden="true" /> : <MessageCircle size={13} aria-hidden="true" />}
                  {c.requests.length ? "طلب خدمة" : "محادثة"}
                </span>
              )}
              <span className={styles.last}>
                {c.lastMessage ? c.lastMessage.text || '📷 صورة' : 'ابدأ المحادثة'}
              </span>
            </span>
            <span className={styles.end}>
              {c.lastMessage && <span className={`${styles.time} num`}>{timeAgo(c.lastMessage.at)}</span>}
              {c.unread > 0 && (
                <span className={`${styles.badge} num`} aria-label={`${c.unread} رسائل غير مقروءة`}>
                  {formatNumber(c.unread)}
                </span>
              )}
            </span>
          </>
        );
        return (
          <li key={c.id}>
            {onSelect ? (
              <button type="button" className={`${styles.item} ${c.id === activeId ? styles.active : ''}`} onClick={() => onSelect(c.id)} aria-current={c.id === activeId || undefined}>
                {content}
              </button>
            ) : (
              <Link to={toMessages(role, c.id)} className={styles.item}>
                {content}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
