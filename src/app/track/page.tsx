'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import StatusTracker from '@/components/StatusTracker';
import { getMockGrievances, getMockGrievanceById } from '@/lib/mock-data';
import { Grievance } from '@/lib/types';
import { CATEGORY_ICONS, STATUS_LABELS, STATUS_COLORS, SEVERITY_COLORS } from '@/lib/constants';
import { Search, Loader2, MapPin, Clock, AlertTriangle, ArrowRight, ChevronRight, Ticket } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

function TrackPageContent() {
  const searchParams = useSearchParams();
  const initialTicket = searchParams.get('ticket') ?? '';

  const [query, setQuery] = useState(initialTicket);
  const [searching, setSearching] = useState(false);
  const [found, setFound] = useState<Grievance | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [allGrievances] = useState<Grievance[]>(getMockGrievances());

  const fetchGrievance = async (t: string) => {
    setSearching(true);
    setNotFound(false);
    setFound(null);

    try {
      const response = await fetch(`/api/grievances?ticket=${t}`);
      const data = await response.json();
      
      if (data && data.ticketNumber) {
        setFound(data);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      setNotFound(true);
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    fetchGrievance(query.trim());
  };

  const [recentFetched, setRecentFetched] = useState(false);
  const [recentGrievances, setRecentGrievances] = useState<Grievance[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(false);

  useState(() => {
    if (initialTicket) {
      fetchGrievance(initialTicket);
    }
    
    // Fetch recent grievances
    setLoadingRecent(true);
    fetch('/api/grievances')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setRecentGrievances(data);
        setLoadingRecent(false);
      })
      .catch(() => setLoadingRecent(false));
  });

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <Navbar />

      <div style={{ maxWidth: 880, margin: '0 auto', padding: '40px 16px 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: '#0f172a', marginBottom: 8 }}>
             Track Your Complaint
          </h1>
          <p style={{ fontSize: 15, color: '#64748b' }}>Enter your ticket number to see real-time status and department progress</p>
        </div>

        {/* Search Bar */}
        <div style={{ maxWidth: 600, margin: '0 auto 40px' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <div style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }}>
                <Ticket size={20} color="#94a3b8" />
              </div>
              <input
                id="ticket-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter ticket number (e.g., TKT-2024-001)"
                style={{
                  width: '100%', padding: '16px 16px 16px 48px', borderRadius: 12,
                  border: '2px solid #e2e8f0', background: '#fff', fontSize: 16,
                  fontFamily: 'monospace', color: '#0f172a', outline: 'none', transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <button
              type="submit"
              disabled={searching || !query.trim()}
              className="btn-primary"
              style={{ padding: '0 24px', borderRadius: 12, height: 'auto' }}
            >
              {searching ? <Loader2 size={20} className="animate-spin" /> : <ArrowRight size={20} />}
            </button>
          </form>
        </div>

        {/* Not Found */}
        {notFound && (
          <div className="card animate-fade-in" style={{ padding: '48px 24px', textAlign: 'center', maxWidth: 400, margin: '0 auto' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>Ticket Not Found</h2>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
              No complaint found with ticket number <strong style={{ color: '#0f172a' }}>{query}</strong>.<br />
              Check the ticket number and try again.
            </p>
            <a href="/submit" className="btn-primary" style={{ display: 'inline-flex' }}>
              File a New Complaint <ArrowRight size={16} />
            </a>
          </div>
        )}

        {/* Found Result */}
        {found && (
          <div className="animate-fade-in-up">
            <StatusTracker grievance={found} />
          </div>
        )}

        {/* All Recent Complaints */}
        {!found && !notFound && (
          <div style={{ marginTop: 40 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
              {loadingRecent && <div style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}><Loader2 className="animate-spin mx-auto" /> Loading recent reports...</div>}
              {!loadingRecent && recentGrievances.length === 0 && (
                <div className="card" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                  No recent reports found.
                </div>
              )}
              {recentGrievances.map((g) => (
                <button
                  key={g.id}
                  onClick={() => { setQuery(g.ticketNumber); setFound(g); }}
                  className="card"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 16, padding: '20px',
                    width: '100%', textAlign: 'left', border: '1px solid #e2e8f0',
                    cursor: 'pointer', background: '#fff'
                  }}
                >
                  <div style={{ fontSize: 28, background: '#f8fafc', padding: 12, borderRadius: 12 }}>
                    {CATEGORY_ICONS[g.category]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, color: '#64748b' }}>
                        {g.ticketNumber}
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800, color: '#fff', backgroundColor: STATUS_COLORS[g.status] }}>
                        {STATUS_LABELS[g.status]}
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800, color: '#fff', backgroundColor: SEVERITY_COLORS[g.severityLevel] }}>
                        {g.severityLevel}
                      </span>
                    </div>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {g.title}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12, color: '#64748b', fontWeight: 500 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={13} /> <span style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.address}</span></span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={13} /> {formatDistanceToNow(new Date(g.createdAt))} ago</span>
                    </div>
                  </div>
                  <div style={{ paddingLeft: 16 }}>
                    <ChevronRight size={20} color="#cbd5e1" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyItems: 'center' }}><Loader2 size={32} className="animate-spin" color="#2563eb" /></div>}>
      <TrackPageContent />
    </Suspense>
  );
}
