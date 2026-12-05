import { Ban, Car, Check, Coins, Gift, MessagesSquare, FileCheck, Flag, Hourglass, Inbox, MessageCircle, Star, User, X } from 'lucide-react';
import styles from './Menus.module.css';

const ICONS = { accepted: Check, confirm: Hourglass, message: MessageCircle, rejected: X, cancelled: Ban, request: Inbox, review: Star, verification: FileCheck, report: Flag, points: Coins, reward: Gift, community: MessagesSquare, roadside: Car };

export default function NotificationIcon({ type, size = 18, className }) {
  const Icon = ICONS[type] ?? User;
  return (
    <span className={className ? `${styles.nIcon} ${className}` : styles.nIcon} data-type={type} aria-hidden="true">
      <Icon size={size} />
    </span>
  );
}
