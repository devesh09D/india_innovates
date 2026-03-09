'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { getMockImpactStats, getMockGrievances } from '@/lib/mock-data';
import { ImpactStats, Grievance } from '@/lib/types';
import { CATEGORY_ICONS, CATEGORY_LABELS, STATUS_LABELS, SEVERITY_COLORS, STATUS_COLORS } from '@/lib/constants';
import {
  CheckCircle, Clock, TrendingUp, Zap,
  ArrowRight, Shield, Globe2, Activity, Award,
  ChevronRight, MapPin
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function HomePage() {
  const [stats, setStats] = useState<ImpactStats | null>(null);
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    setStats(getMockImpactStats());
    setGrievances(getMockGrievances().slice(0, 6));
  }, []);

  useEffect(() => {
    if (!stats) return;
    const target = stats.resolvedTotal;
    const step = target / 120;
    let curr = 0;
    const t = setInterval(() => {
      curr = Math.min(curr + step, target);
      setCounter(Math.round(curr));
      if (curr >= target) clearInterval(t);
    }, 16);
    return () => clearInterval(t);
  }, [stats]);

  const categories = [
    'POTHOLE', 'SEWAGE', 'WATER_SUPPLY', 'ELECTRICITY',
    'GARBAGE', 'STREET_LIGHT', 'PUBLIC_PROPERTY', 'NOISE_POLLUTION',
    'AIR_QUALITY', 'OTHER',
  ] as const;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Navbar impactStats={stats ?? undefined} />

      {/* ============ HERO ============ */}
      <section className="hero-mesh" style={{ position: 'relative', overflow: 'hidden', paddingBottom: 0 }}>
        {/* Orbs */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -120, right: -120, width: 600, height: 600, borderRadius: '50%', background: 'rgba(37,99,235,0.15)', filter: 'blur(80px)' }} />
          <div style={{ position: 'absolute', bottom: -60, left: -80, width: 400, height: 400, borderRadius: '50%', background: 'rgba(5,150,105,0.12)', filter: 'blur(60px)' }} />
          <div style={{ position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 400, borderRadius: '50%', background: 'rgba(126,58,242,0.08)', filter: 'blur(80px)' }} />
        </div>

        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '96px 16px 128px', textAlign: 'center' }}>
          {/* Pill badge */}
          <div className="animate-fade-in" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 18px', borderRadius: 999, background: 'rgba(37,99,235,0.15)', border: '1px solid rgba(99,150,250,0.3)', marginBottom: 32 }}>
            <Zap size={14} color="#fbbf24" />
            <span style={{ fontSize: 12.5, fontWeight: 700, color: '#93c5fd', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              AI-Powered Civic Redressal Platform
            </span>
          </div>

          <h1 className="animate-fade-in-up delay-100" style={{ fontSize: 'clamp(2.4rem,6vw,4.5rem)', fontWeight: 900, lineHeight: 1.05, color: '#fff', fontFamily: "'Plus Jakarta Sans',sans-serif", letterSpacing: '-0.03em', marginBottom: 24 }}>
            Your Voice,<br />
            <span className="gradient-text">Government Action.</span>
          </h1>

          <p className="animate-fade-in-up delay-200" style={{ fontSize: 'clamp(1rem,2vw,1.2rem)', color: '#93c5fd', maxWidth: 600, margin: '0 auto 40px', lineHeight: 1.7 }}>
            Report civic issues with AI-powered analysis. Track resolution in real-time.
            Hold your government accountable — from pothole to resolution.
          </p>

          {/* Buttons */}
          <div className="animate-fade-in-up delay-300" style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/submit" className="btn-primary" style={{ fontSize: 15, padding: '13px 28px', borderRadius: 12, boxShadow: '0 8px 32px rgba(37,99,235,0.4)' }}>
              🚨 Report an Issue <ArrowRight size={17} />
            </Link>
            <Link href="/track" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 12,
              background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.15)',
              color: '#e2e8f0', fontSize: 15, fontWeight: 600, textDecoration: 'none',
              transition: 'all 0.2s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}>
              🔍 Track Complaint
            </Link>
          </div>

          {/* Trust pills */}
          <div className="animate-fade-in-up delay-400" style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', marginTop: 48, color: '#64748b' }}>
            {[
              { icon: Shield, label: 'Govt. Verified' },
              { icon: Globe2, label: '6 Languages' },
              { icon: Activity, label: 'Live Tracking' },
              { icon: Award, label: 'WCAG 2.1' },
            ].map(({ icon: Icon, label }, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 500, color: '#475569' }}>
                <Icon size={14} color="#6b7280" />{label}
              </span>
            ))}
          </div>
        </div>

        {/* Wave */}
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', marginTop: -1 }}>
          <path d="M0 60H1440V25C1200 60 900 5 720 25C540 45 240 5 0 25V60Z" fill="#f8fafc" />
        </svg>
      </section>

      {/* ============ STATS ============ */}
      {stats && (
        <section style={{ padding: '0 16px', maxWidth: 1280, margin: '-24px auto 64px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16 }}>
            {[
              { icon: CheckCircle, iconColor: '#059669', iconBg: '#ecfdf5', borderColor: '#a7f3d0', value: counter.toLocaleString(), label: 'Total Issues Resolved', sub: 'Since platform launch' },
              { icon: Clock, iconColor: '#d97706', iconBg: '#fffbeb', borderColor: '#fde68a', value: stats.pendingTotal.toLocaleString(), label: 'Active Complaints', sub: 'Being processed now' },
              { icon: Zap, iconColor: '#2563eb', iconBg: '#eff6ff', borderColor: '#bfdbfe', value: String(stats.resolvedLast24h), label: 'Resolved (24h)', sub: 'Issues fixed today' },
              { icon: TrendingUp, iconColor: '#7c3aed', iconBg: '#f5f3ff', borderColor: '#ddd6fe', value: `${stats.avgResolutionHours}h`, label: 'Avg. Resolution', sub: 'Faster every month' },
            ].map(({ icon: Icon, iconColor, iconBg, borderColor, value, label, sub }, i) => (
              <div key={i} className={`stat-card animate-fade-in-up delay-${(i + 1) * 100}`} style={{ borderTop: `3px solid ${borderColor}` }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                  <Icon size={22} color={iconColor} />
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: '#0f172a', letterSpacing: '-0.04em', lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginTop: 6 }}>{label}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>{sub}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ============ CATEGORIES ============ */}
      <section style={{ padding: '0 16px 80px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 'clamp(1.6rem,3vw,2.25rem)', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            Report Any Civic Issue
          </h2>
          <p style={{ color: '#64748b', marginTop: 10, fontSize: 16 }}>
            AI automatically categorizes your complaint and routes it to the right department
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 14 }}>
          {categories.map((cat, i) => (
            <Link key={cat} href={`/submit?category=${cat}`} style={{ textDecoration: 'none' }}>
              <div className={`card animate-fade-in-up`} style={{
                padding: '24px 16px', textAlign: 'center', cursor: 'pointer',
                animationDelay: `${i * 40}ms`,
                transition: 'all 0.25s ease',
              }}
                onMouseEnter={e => { const el = e.currentTarget; el.style.borderColor = '#bfdbfe'; el.style.background = '#eff6ff'; }}
                onMouseLeave={e => { const el = e.currentTarget; el.style.borderColor = '#e8edf2'; el.style.background = '#fff'; }}>
                <div style={{ fontSize: 38, marginBottom: 10, lineHeight: 1 }}>
                  {CATEGORY_ICONS[cat]}
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', lineHeight: 1.4 }}>
                  {CATEGORY_LABELS[cat]}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============ RECENT COMPLAINTS ============ */}
      <section style={{ background: '#fff', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', padding: '80px 16px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2 style={{ fontSize: 'clamp(1.6rem,3vw,2.25rem)', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
                Recent Community Reports
              </h2>
              <p style={{ color: '#64748b', marginTop: 8, fontSize: 15 }}>Live updates from citizens across the city</p>
            </div>
            <Link href="/track" style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#2563eb', fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>
              View all <ChevronRight size={16} />
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 16 }}>
            {grievances.map((g, i) => (
              <Link key={g.id} href={`/track?ticket=${g.ticketNumber}`} style={{ textDecoration: 'none' }}>
                <div className={`card animate-fade-in-up`} style={{ padding: '20px 22px', animationDelay: `${i * 80}ms` }}
                  onMouseEnter={e => { const el = e.currentTarget; el.style.borderColor = '#bfdbfe'; }}
                  onMouseLeave={e => { const el = e.currentTarget; el.style.borderColor = '#e8edf2'; }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                        {CATEGORY_ICONS[g.category]}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#fff', background: STATUS_COLORS[g.status], padding: '3px 9px', borderRadius: 999, letterSpacing: '0.02em', textTransform: 'uppercase' }}>
                        {STATUS_LABELS[g.status]}
                      </span>
                    </div>
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: '#fff', background: SEVERITY_COLORS[g.severityLevel], padding: '3px 9px', borderRadius: 999, textTransform: 'uppercase', flexShrink: 0 }}>
                      {g.severityLevel}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 8, lineHeight: 1.4 }} className="line-clamp-2">
                    {g.title}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#64748b', marginBottom: 12 }}>
                    <MapPin size={12} />
                    <span className="line-clamp-1">{g.address}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid #f8fafc' }}>
                    <span style={{ fontSize: 11.5, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={11} /> {formatDistanceToNow(new Date(g.createdAt))} ago
                    </span>
                    <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                      View details <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section style={{ padding: '80px 16px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <h2 style={{ fontSize: 'clamp(1.6rem,3vw,2.25rem)', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.03em', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            How PS-CRM Works
          </h2>
          <p style={{ color: '#64748b', marginTop: 10, fontSize: 16 }}>Four steps from complaint to resolution</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 32 }}>
          {[
            { step: '01', emoji: '📷', title: 'Upload & Capture', desc: 'Upload photos. Gemini AI instantly detects the problem type and severity.', grad: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' },
            { step: '02', emoji: '📍', title: 'Auto-Location', desc: 'GPS auto-captures your exact coordinates and reverse-geocodes to an address.', grad: 'linear-gradient(135deg,#8b5cf6,#6d28d9)' },
            { step: '03', emoji: '🏛️', title: 'Smart Routing', desc: 'AI routes your complaint to the exact government department responsible.', grad: 'linear-gradient(135deg,#f59e0b,#d97706)' },
            { step: '04', emoji: '✅', title: 'Track & Resolve', desc: 'Real-time status updates with SLA countdown. Notified when resolved.', grad: 'linear-gradient(135deg,#059669,#047857)' },
          ].map((item, i) => (
            <div key={i} className={`animate-fade-in-up delay-${(i + 1) * 100}`} style={{ textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: item.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 16px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
                {item.emoji}
              </div>
              <div style={{ fontSize: 64, fontWeight: 900, color: '#f1f5f9', lineHeight: 1, marginBottom: -16, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{item.step}</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#0f172a', marginBottom: 8, position: 'relative' }}>{item.title}</h3>
              <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.6 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section style={{ padding: '0 16px 80px', maxWidth: 1000, margin: '0 auto' }}>
        <div style={{
          borderRadius: 24, padding: '64px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(135deg,#1e3a8a 0%,#2563eb 50%,#1d4ed8 100%)',
        }}>
          <div style={{ position: 'absolute', top: -60, right: -60, width: 250, height: 250, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ position: 'absolute', bottom: -60, left: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: 52, marginBottom: 20 }}>🏛️</div>
            <h2 style={{ fontSize: 'clamp(1.6rem,3vw,2.25rem)', fontWeight: 800, color: '#fff', marginBottom: 16, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
              Be the Change in Your City
            </h2>
            <p style={{ color: '#bfdbfe', fontSize: 16, maxWidth: 500, margin: '0 auto 32px', lineHeight: 1.7 }}>
              Every complaint filed is a step toward better public infrastructure. Join thousands of active citizens.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/submit" className="btn-success" style={{ fontSize: 15, padding: '13px 28px', borderRadius: 12 }}>
                🚨 File Your First Complaint <ArrowRight size={17} />
              </Link>
              <Link href="/admin" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 12,
                background: 'rgba(255,255,255,0.1)', border: '1.5px solid rgba(255,255,255,0.2)',
                color: '#e2e8f0', fontSize: 15, fontWeight: 600, textDecoration: 'none',
              }}>
                ⚙️ Admin Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#0f172a', padding: '48px 16px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={18} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: '#f1f5f9', fontFamily: "'Plus Jakarta Sans',sans-serif" }}>PS-CRM</div>
              <div style={{ fontSize: 11, color: '#475569' }}>Public Service Civic Redressal Management</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {[['/', 'Home'], ['/submit', 'Report'], ['/track', 'Track'], ['/admin', 'Admin']].map(([href, label]) => (
              <Link key={href} href={href} style={{ fontSize: 13, color: '#475569', textDecoration: 'none', transition: 'color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#f1f5f9')}
                onMouseLeave={e => (e.currentTarget.style.color = '#475569')}>
                {label}
              </Link>
            ))}
          </div>
          <p style={{ fontSize: 12, color: '#334155', textAlign: 'center' }}>
            © 2024 PS-CRM · Government of India Initiative<br />Data hosted on Indian Cloud Regions (ap-south-1)
          </p>
        </div>
      </footer>
    </div>
  );
}
