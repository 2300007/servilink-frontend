import { useState } from 'react';
import { Building2, FileText, Plus, Trash2, Users } from 'lucide-react';
import Badge from '../common/Badge.jsx';
import Button from '../common/Button.jsx';
import Card from '../common/Card.jsx';
import StatCard from '../common/StatCard.jsx';
import TextField from '../forms/TextField.jsx';
import { useToast } from '../../hooks/useToast.js';
import { formatNumber } from '../../utils/format.js';
import ui from '../common/ui.module.css';

// 08c Provider Dashboard — Company: team, quotes and projects above the shared provider dashboard.
export function CompanyDashboardPanel({ profile: p }) {
  return (
    <Card
      title={
        <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          لوحة الشركة <Badge tone="teal" icon={Building2}>شركة</Badge>
        </span>
      }
    >
      <div className={ui.stats}>
        <StatCard label="طلبات عروض أسعار جديدة" value={3} icon={FileText} hint="ردّ خلال 24 ساعة" />
        <StatCard label="أفراد الفريق" value={p.teamSize} icon={Users} />
        <StatCard label="مشروعات منشورة" value={p.projects.length} icon={Building2} />
      </div>
    </Card>
  );
}

// 09c Company Profile Editor: company-only fields (commercial register, team, projects).
export function CompanyEditorCard({ profile: p }) {
  const toast = useToast();
  const [reg, setReg] = useState(p.commercialReg);
  const [size, setSize] = useState(String(p.teamSize));
  const [team, setTeam] = useState(p.team);
  const [projects, setProjects] = useState(p.projects);
  const [draft, setDraft] = useState('');

  return (
    <Card title="بيانات الشركة">
      <div className={ui.split}>
        <TextField label="رقم السجل التجاري" value={reg} onChange={(e) => setReg(e.target.value)} inputMode="numeric" hint="بيتراجع مع التوثيق" />
        <TextField label="عدد أفراد الفريق" value={size} onChange={(e) => setSize(e.target.value)} inputMode="numeric" />
      </div>
      <h3>فريق العمل</h3>
      <ul className={ui.stack} style={{ listStyle: 'none', padding: 0 }}>
        {team.map((m) => (
          <li key={m.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>
              <strong>{m.name}</strong> · {m.role}
            </span>
            <Button variant="ghost" size="sm" onClick={() => setTeam(team.filter((t) => t !== m))} aria-label={`حذف ${m.name}`}>
              <Trash2 size={16} aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
      <h3>مشروعات سابقة</h3>
      <ul>
        {projects.map((pr) => (
          <li key={pr.title}>
            {pr.title} (<span className="num">{pr.year}</span>)
          </li>
        ))}
      </ul>
      <div style={{ display: 'flex', gap: 12, alignItems: 'end' }}>
        <TextField label="أضف مشروع" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="مثال: تشطيب شقة 120 م² — المعادي" style={{ flex: 1 }} />
        <Button
          variant="secondary"
          disabled={!draft.trim()}
          onClick={() => {
            setProjects([...projects, { title: draft.trim(), year: new Date().getFullYear() }]);
            setDraft('');
          }}
        >
          <Plus size={16} aria-hidden="true" /> إضافة
        </Button>
      </div>
      <div style={{ marginTop: 16 }}>
        <Button variant="primary" onClick={() => toast(`تم حفظ بيانات الشركة (${formatNumber(team.length)} في الفريق)`)}>
          حفظ بيانات الشركة
        </Button>
      </div>
    </Card>
  );
}
