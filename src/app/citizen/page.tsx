'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { 
  Plus, FileText, CheckCircle2, Clock, AlertTriangle, 
  MapPin, ChevronRight, Activity, CalendarDays, LogOut, Loader2
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Grievance } from '@/lib/types';
import { CATEGORY_ICONS, CATEGORY_LABELS } from '@/lib/constants';
import { format } from 'date-fns';

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'RESOLVED': return { label: 'Resolved', bg: '#ecfdf5', text: '#059669', dot: '#10b981' };
    case 'IN_PROGRESS': return { label: 'In Progress', bg: '#eff6ff', text: '#2563eb', dot: '#3b82f6' };
    case 'PENDING': return { label: 'Pending Assessment', bg: '#fffbeb', text: '#d97706', dot: '#f59e0b' };
    default: return { label: status, bg: '#f1f5f9', text: '#475569', dot: '#64748b' };
  }
};

export default function CitizenDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'resolved'>('all');
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/grievances')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setGrievances(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [status]);

  if (status === 'loading' || loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
        <Loader2 size={40} className="animate-spin" color="#2563eb" />
      </div>
    );
  }

  const stats = [
    { label: 'Total Reported', value: grievances.length, icon: FileText, color: '#3b82f6', bg: '#eff6ff' },
    { label: 'Resolved', value: grievances.filter(g => g.status === 'RESOLVED').length, icon: CheckCircle2, color: '#10b981', bg: '#ecfdf5' },
    { label: 'Pending', value: grievances.filter(g => g.status !== 'RESOLVED').length, icon: Clock, color: '#f59e0b', bg: '#fffbeb' },
    { label: 'High Priority', value: grievances.filter(g => g.severityLevel === 'HIGH' || g.severityLevel === 'CRITICAL').length, icon: AlertTriangle, color: '#ef4444', bg: '#fef2f2' },
  ];

  const filtered = grievances.filter(c => {
    if (activeTab === 'pending') return c.status !== 'RESOLVED';
    if (activeTab === 'resolved') return c.status === 'RESOLVED';
    return true;
  });

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* ── HEADER ── */}
      <header style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(37,99,235,0.3)' }}>
              <Activity size={20} color="#fff" />
            </div>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.2 }}>Citizen Control Center</h1>
              <p style={{ fontSize: 12, color: '#64748b', margin: 0 }}>Welcome back, {session?.user?.name || 'Citizen'}.</p>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Link href="/submit" style={{ textDecoration: 'none' }}>
              <button style={{
                background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', color: '#fff', border: 'none',
                padding: '10px 20px', borderRadius: 10, fontWeight: 700, fontSize: 14,
                display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(37,99,235,0.25)', transition: 'transform 0.2s',
              }}>
                <Plus size={18} /> File New Complaint
              </button>
            </Link>
            <div style={{ width: 1, height: 32, background: '#e2e8f0' }} />
            <button onClick={() => signOut({ callbackUrl: '/' })} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px 80px' }}>
        
        {/* ── STATS GRID ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, marginBottom: 40 }}>
          {stats.map(s => (
            <div key={s.label} style={{ background: '#fff', padding: '24px', borderRadius: 20, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: -10, right: -10, width: 80, height: 80, background: s.bg, borderRadius: '50%', opacity: 0.5 }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <s.icon size={20} color={s.color} />
                </div>
                <div style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{s.value}</div>
              </div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#64748b' }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* ── MAIN CONTENT ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 32 }}>
          
          <div style={{ background: '#fff', borderRadius: 24, padding: 32, border: '1px solid #e2e8f0', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: 0 }}>My Active Grievances</h2>
              
              <div style={{ display: 'flex', background: '#f1f5f9', padding: 4, borderRadius: 10 }}>
                {['all', 'pending', 'resolved'].map(t => (
                  <button key={t} onClick={() => setActiveTab(t as any)} style={{
                    padding: '6px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontSize: 13, fontWeight: 600, textTransform: 'capitalize', transition: 'all 0.2s',
                    background: activeTab === t ? '#fff' : 'transparent',
                    color: activeTab === t ? '#0f172a' : '#64748b',
                    boxShadow: activeTab === t ? '0 2px 6px rgba(0,0,0,0.05)' : 'none',
                  }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {filtered.length === 0 && (
                <div style={{ padding: '60px 0', textAlign: 'center' }}>
                   <div style={{ fontSize: 40, marginBottom: 16 }}>📁</div>
                   <h3 style={{ fontSize: 18, color: '#0f172a', fontWeight: 700 }}>No grievances found</h3>
                   <p style={{ color: '#64748b', fontSize: 14 }}>Your submitted complaints will appear here.</p>
                </div>
              )}
              {filtered.map(item => {
                const badge = getStatusBadge(item.status);
                return (
                  <Link key={item.id} href={`/track?ticket=${item.ticketNumber}`} style={{ textDecoration: 'none' }}>
                    <div style={{
                      display: 'flex', gap: 20, padding: 20, borderRadius: 16,
                      border: '1px solid #e2e8f0', background: '#f8fafc',
                      transition: 'all 0.2s', cursor: 'pointer',
                    }} className="hover:border-blue-200 hover:shadow-md">
                      
                      {item.imageUrls?.[0] ? (
                        <img src={item.imageUrls[0]} alt="Issue" style={{ width: 120, height: 100, borderRadius: 12, objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: 120, height: 100, borderRadius: 12, background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <FileText size={24} color="#94a3b8" />
                        </div>
                      )}

                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 800, color: '#3b82f6', letterSpacing: '0.05em', fontFamily: 'monospace' }}>{item.ticketNumber}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: badge.bg, borderRadius: 99, color: badge.text, fontSize: 11, fontWeight: 700 }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: badge.dot }} />
                            {badge.label}
                          </div>
                        </div>
                        
                        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: '0 0 10px 0' }}>{item.title}</h3>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 13, color: '#64748b', fontWeight: 500 }}>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><MapPin size={14} /> <span style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.address}</span></div>
                          <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#cbd5e1' }} />
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}><CalendarDays size={14} /> {format(new Date(item.createdAt), 'dd MMM yyyy')}</div>
                          <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#cbd5e1' }} />
                          <div>{CATEGORY_ICONS[item.category]} {CATEGORY_LABELS[item.category]}</div>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', paddingLeft: 16 }}>
                        <ChevronRight size={24} color="#cbd5e1" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
