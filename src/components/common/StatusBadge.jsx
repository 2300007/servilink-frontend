import Badge from './Badge.jsx';
import { REQUEST_STATUS } from '../../utils/requestStatus.js';

export default function StatusBadge({ status, label }) {
  const meta = REQUEST_STATUS[status];
  if (!meta) return null;
  return (
    <Badge tone={meta.tone} icon={meta.icon}>
      {label ?? meta.label}
    </Badge>
  );
}
