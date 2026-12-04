import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown, Plus, ShieldCheck, User } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useDismiss } from '../../hooks/useDismiss.js';
import { PATHS } from '../../routes/paths.js';
import { ROLE_LABEL } from './navConfig.js';
import styles from './Menus.module.css';

/*
 * "Menu - حساب العميل / مقدم الخدمة": current account, «إضافة حساب آخر», profile, sign out.
 * Switching between saved accounts needs the backend (multi-session), so only the current one is listed.
 */
export default function AccountMenu({ compact = false }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const profilePath = { customer: PATHS.customerProfile, provider: PATHS.providerProfileEditor }[user.role];
  const signOut = async (to = PATHS.landing) => {
    setOpen(false);
    await logout();
    navigate(to);
  };

  return (
    <div className={styles.wrap} ref={ref}>
      <button
        type="button"
        className={compact ? styles.avatarBtn : styles.accountBtn}
        aria-label="حسابك"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
      >
        <Avatar name={user.name} size={compact ? 40 : 32} />
        {!compact && (
          <>
            <span className={styles.accountText}>
              <span className={styles.accountName}>{user.name}</span>
              <span className={styles.accountRole}>{ROLE_LABEL[user.role]}</span>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </>
        )}
      </button>

      {open && (
        <div className={`${styles.menu} ${styles.accountMenu}`} role="menu">
          <p className={styles.menuLabel}>حساباتك</p>
          <div className={styles.current}>
            <Avatar name={user.name} size={36} />
            <span className={styles.accountText}>
              <span className={styles.accountName}>{user.name}</span>
              <span className={styles.accountRole}>{ROLE_LABEL[user.role]}</span>
            </span>
            <Check size={18} className={styles.check} aria-hidden="true" />
          </div>
          <button type="button" role="menuitem" className={styles.menuItem} onClick={() => signOut(PATHS.login)}>
            <Plus size={18} aria-hidden="true" />
            إضافة حساب آخر
          </button>
          <hr className={styles.sep} />
          {profilePath && (
            <Link role="menuitem" to={profilePath} className={styles.menuItem} onClick={close}>
              <User size={18} aria-hidden="true" />
              {user.role === 'provider' ? 'ملفي وخدماتي' : 'ملفي الشخصي'}
            </Link>
          )}
          {user.role === 'provider' && (
            <Link role="menuitem" to={PATHS.providerVerification} className={styles.menuItem} onClick={close}>
              <ShieldCheck size={18} aria-hidden="true" />
              حالة التوثيق
            </Link>
          )}
          <hr className={styles.sep} />
          <button type="button" role="menuitem" className={`${styles.menuItem} ${styles.danger}`} onClick={() => signOut()}>
            <ArrowLeft size={18} className="icon-directional" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  );
}
