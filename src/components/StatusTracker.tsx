'use client';

import { Grievance } from '@/lib/types';
import {
  STATUS_LABELS, STATUS_ORDER, STATUS_COLORS,
  CATEGORY_LABELS, CATEGORY_ICONS, DEPARTMENT_LABELS, SEVERITY_COLORS
} from '@/lib/constants';
import { CheckCircle, Clock, Circle } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface StatusTrackerProps {
  grievance: Grievance;
}

const STATUS_STEP_INFO: Record<string, { icon: string; desc: string }> = {
  PENDING: { icon: '📬', desc: 'Complaint received in system' },
  ACKNOWLEDGED: { icon: '👁️', desc: 'Reviewed by department head' },
  IN_REVIEW: { icon: '🔍', desc: 'Under technical assessment' },
  ASSIGNED: { icon: '👷', desc: 'Assigned to field engineer' },
  IN_PROGRESS: { icon: '🔧', desc: 'Active repair/resolution work' },
  RESOLVED: { icon: '✅', desc: 'Issue resolved & verified' },
};

export default function StatusTracker({ grievance }: StatusTrackerProps) {
  const currentStatusIndex = STATUS_ORDER.indexOf(grievance.status);
  const isResolved = grievance.status === 'RESOLVED' || grievance.status === 'CLOSED';

  const getSLAInfo = () => {
    if (!grievance.slaDeadline) return null;
    const deadline = new Date(grievance.slaDeadline);
    const now = new Date();
    const isOverdue = now > deadline && !isResolved;
    const timeLeft = isResolved
      ? 'Completed'
      : isOverdue
      ? `Overdue by ${formatDistanceToNow(deadline)}`
      : `${formatDistanceToNow(deadline)} remaining`;

    const totalMs = deadline.getTime() - new Date(grievance.createdAt).getTime();
    const elapsedMs = Math.min(now.getTime() - new Date(grievance.createdAt).getTime(), totalMs);
    const progress = isResolved ? 100 : Math.min((elapsedMs / totalMs) * 100, 100);

    return { deadline, isOverdue, timeLeft, progress };
  };

  const sla = getSLAInfo();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Ticket Header */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)', borderRadius: 20, padding: 24, paddingBottom: 20, color: '#fff', boxShadow: '0 10px 30px rgba(30,58,138,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 24 }}>{CATEGORY_ICONS[grievance.category]}</span>
              <span style={{ padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 800, color: '#fff', backgroundColor: STATUS_COLORS[grievance.status], textTransform: 'uppercase' }}>
                {STATUS_LABELS[grievance.status]}
              </span>
              <span style={{ padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 800, color: '#fff', backgroundColor: SEVERITY_COLORS[grievance.severityLevel], textTransform: 'uppercase' }}>
                PRIORITY: {grievance.severityLevel}
              </span>
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.3, marginBottom: 6, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{grievance.title}</h2>
            <p style={{ color: '#93c5fd', fontSize: 14, fontWeight: 500 }}>{CATEGORY_LABELS[grievance.category]}</p>
          </div>
          
          <div style={{ textAlign: 'right', background: 'rgba(255,255,255,0.08)', padding: '12px 16px', borderRadius: 12, minWidth: 200 }}>
            <div style={{ fontSize: 11, color: '#93c5fd', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Ticket Number</div>
            <div style={{ fontFamily: 'monospace', fontWeight: 900, fontSize: 18, color: '#fff', letterSpacing: '0.05em' }}>{grievance.ticketNumber}</div>
            <div style={{ fontSize: 11, color: '#bfdbfe', marginTop: 8 }}>
              Filed {formatDistanceToNow(new Date(grievance.createdAt))} ago
            </div>
          </div>
        </div>

        {/* SLA Bar */}
        {sla && (
          <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 12, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, marginBottom: 8, fontWeight: 600 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#bfdbfe' }}>
                <Clock size={14} /> SLA Countdown
              </span>
              <span style={{ color: sla.isOverdue ? '#fca5a5' : isResolved ? '#6ee7b7' : '#fff' }}>
                {sla.isOverdue && '⚠️ '}{sla.timeLeft}
              </span>
            </div>
            <div style={{ width: '100%', background: 'rgba(255,255,255,0.2)', borderRadius: 99, height: 6, overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%', borderRadius: 99, transition: 'width 0.5s',
                  background: isResolved ? '#34d399' : sla.isOverdue ? '#f87171' : '#60a5fa',
                  width: `${sla.progress}%`
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#93c5fd', marginTop: 8, fontWeight: 500 }}>
              <span>Created: {format(new Date(grievance.createdAt), 'dd MMM, hh:mm a')}</span>
              <span>Deadline: {format(sla.deadline, 'dd MMM, hh:mm a')}</span>
            </div>
          </div>
        )}
      </div>

      {/* Progress Steps */}
      <div className="card" style={{ padding: 32 }}>
        <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginBottom: 28, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
          🗂️ Department Journey
        </h3>
        <div style={{ position: 'relative' }}>
          {/* Connector Line */}
          <div style={{ position: 'absolute', left: 20, top: 40, bottom: 20, width: 2, background: 'linear-gradient(to bottom, #cbd5e1, transparent)' }} />
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {STATUS_ORDER.map((status, index) => {
              const historyEntry = grievance.statusHistory.find((h) => h.status === status);
              const isCompleted = currentStatusIndex > index || (isResolved && index <= STATUS_ORDER.length - 1);
              const isCurrent = grievance.status === status;
              const isUpcoming = currentStatusIndex < index;
              const stepInfo = STATUS_STEP_INFO[status];

              return (
                <div key={status} style={{ display: 'flex', gap: 20, paddingBottom: 32, position: 'relative' }}>
                  {/* Step indicator */}
                  <div style={{ flexShrink: 0, width: 42, height: 42, zIndex: 10, display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                      background: isCompleted ? '#10b981' : isCurrent ? '#2563eb' : '#f8fafc',
                      color: isCompleted ? '#fff' : isCurrent ? '#fff' : '#94a3b8',
                      border: `2px solid ${isCompleted ? '#10b981' : isCurrent ? '#2563eb' : '#e2e8f0'}`,
                      boxShadow: isCurrent ? '0 0 0 4px rgba(37,99,235,0.15)' : 'none',
                      transition: 'all 0.3s'
                    }}>
                      {isCompleted ? <CheckCircle size={22} color="#fff" /> : isCurrent ? <span>{stepInfo.icon}</span> : <Circle size={16} />}
                    </div>
                  </div>

                  {/* Step content */}
                  <div style={{ flex: 1, minWidth: 0, opacity: isUpcoming ? 0.4 : 1, paddingTop: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 15, fontWeight: 800, color: isCurrent ? '#1d4ed8' : isCompleted ? '#0f172a' : '#64748b' }}>
                        {STATUS_LABELS[status]}
                      </span>
                      {isCurrent && (
                        <span style={{ padding: '2px 8px', borderRadius: 99, background: '#eff6ff', color: '#2563eb', fontSize: 11, fontWeight: 700 }}>
                          Current
                        </span>
                      )}
                      {isCompleted && historyEntry && (
                        <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>
                          {format(new Date(historyEntry.createdAt), 'dd MMM, hh:mm a')}
                        </span>
                      )}
                    </div>
                    
                    <p style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>{stepInfo.desc}</p>
                    
                    {historyEntry?.note && (
                      <div style={{ marginTop: 10, padding: '10px 14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 13, color: '#334155' }}>
                        💬 {historyEntry.note}
                      </div>
                    )}
                    
                    {historyEntry?.department && (
                      <p style={{ fontSize: 12, color: '#2563eb', fontWeight: 600, marginTop: 10 }}>
                        🏛️ {DEPARTMENT_LABELS[historyEntry.department]}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid for Bottom Details */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
        
        {/* Before & After (if resolved) */}
        {isResolved && grievance.imageUrls.length > 0 && (
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', marginBottom: 16 }}>📸 Before & After Proof</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 8 }}>Before</p>
                <div style={{ aspectRatio: '16/9', background: '#f1f5f9', borderRadius: 12, overflow: 'hidden' }}>
                  <img src={grievance.imageUrls[0]} alt="Before" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </div>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#059669', textTransform: 'uppercase', marginBottom: 8 }}>After</p>
                <div style={{ aspectRatio: '16/9', background: '#ecfdf5', borderRadius: 12, border: '2px dashed #6ee7b7', display: 'flex', alignItems: 'center', justifyItems: 'center', flexDirection: 'column', gap: 4, justifyContent: 'center' }}>
                  <CheckCircle size={24} color="#10b981" />
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>Resolved</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Analysis Card */}
        {grievance.aiCategory && (
          <div style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #eff6ff 100%)', borderRadius: 20, border: '1px solid #ddd6fe', padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: '#5b21b6', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>🤖</span> Gemini AI Verification
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, textAlign: 'center' }}>
              <div style={{ background: 'rgba(255,255,255,0.7)', borderRadius: 12, padding: '12px 8px' }}>
                <div style={{ fontSize: 24, marginBottom: 4 }}>{CATEGORY_ICONS[grievance.aiCategory]}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#334155', lineHeight: 1.2 }}>{CATEGORY_LABELS[grievance.aiCategory]}</div>
                <div style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>Category</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.7)', borderRadius: 12, padding: '12px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ padding: '4px 10px', borderRadius: 99, fontSize: 10, fontWeight: 800, color: '#fff', backgroundColor: SEVERITY_COLORS[grievance.aiSeverity!], display: 'inline-block', marginBottom: 4 }}>
                  {grievance.aiSeverity}
                </div>
                <div style={{ fontSize: 10, color: '#64748b' }}>Severity</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.7)', borderRadius: 12, padding: '12px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#6d28d9', marginBottom: 2 }}>
                  {grievance.aiConfidence ? `${Math.round(grievance.aiConfidence * 100)}%` : 'N/A'}
                </div>
                <div style={{ fontSize: 10, color: '#64748b' }}>Confidence</div>
              </div>
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
}
