import { CircleAlert, Clock, ShieldCheck, ShieldX } from 'lucide-react';
import { timeAgo } from '../../utils/format.js';

// Labels and tones shared by the admin tables (A1–A6). Tone names map to Admin.module.css `tone*` classes.
export const PRIORITY = {
  urgent: { label: 'عاجل', tone: 'toneDanger' },
  medium: { label: 'متوسط', tone: 'toneProgress' },
  low: { label: 'منخفض', tone: 'toneInfo' },
};
export const REPORT_STATUS = {
  open: { label: 'مفتوح', tone: 'toneProgress' },
  reviewing: { label: 'قيد المراجعة', tone: 'toneInfo' },
  resolved: { label: 'مغلق', tone: 'toneSuccess' },
};
export const USER_STATUS = {
  active: { label: 'نشط', tone: 'toneSuccess' },
  pending_verification: { label: 'بانتظار التوثيق', tone: 'toneInfo' },
  suspended: { label: 'موقوف', tone: 'toneDanger' },
};
export const ROLE = {
  customer: { label: 'عميل', tone: 'toneInfo' },
  provider: { label: 'مقدم خدمة', tone: 'toneProgress' },
};
export const VERIFY_STATUS = {
  pending: { label: 'بانتظار المراجعة', tone: 'toneInfo', icon: Clock },
  verified: { label: 'تم التوثيق', tone: 'toneSuccess', icon: ShieldCheck },
  rejected: { label: 'مرفوض', tone: 'toneDanger', icon: ShieldX },
};
export const SUSPEND_REASONS = ['سلوك غير لائق مع المستخدمين', 'بلاغات متكررة', 'احتيال أو بيانات مزيفة', 'مخالفة شروط الاستخدام'];
export const ReportIcon = CircleAlert;

// «قبل يومين» without «قبل» for compact table cells.
export const ago = (iso) => timeAgo(iso).replace(/^(منذ|قبل)\s*/, '');
