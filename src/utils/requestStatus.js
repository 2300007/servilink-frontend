import { Ban, CalendarCheck, CircleCheck, Clock, Hourglass, Wrench, X } from 'lucide-react';

// Request status → badge (Design System v2 §4 status colours). Labels follow 13/16/23 frames.
export const REQUEST_STATUS = {
  pending: { label: 'بانتظار الرد', tone: 'info', icon: Clock },
  accepted: { label: 'تم القبول', tone: 'success', icon: CalendarCheck },
  in_progress: { label: 'قيد التنفيذ', tone: 'progress', icon: Wrench },
  awaiting_confirmation: { label: 'بانتظار تأكيد الإتمام', tone: 'progress', icon: Hourglass },
  completed: { label: 'مكتمل', tone: 'success', icon: CircleCheck },
  rejected: { label: 'تم الرفض', tone: 'danger', icon: X },
  cancelled: { label: 'ملغي', tone: 'neutral', icon: Ban },
};

export const ACTIVE_STATUSES = ['pending', 'accepted', 'in_progress', 'awaiting_confirmation'];
export const CLOSED_STATUSES = ['completed', 'rejected', 'cancelled'];

export const TIME_LABELS = { morning: 'صباحًا', afternoon: 'ظهرًا', evening: 'مساءً' };
