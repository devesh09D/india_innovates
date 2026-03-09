'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import {
  Shield, Globe, Bell, ChevronDown, Menu, X,
  CheckCircle, Clock, TrendingUp, BarChart3, Zap
} from 'lucide-react';
import { ImpactStats } from '@/lib/types';
import { RESOLVED_SOLUTIONS_TICKER } from '@/lib/mock-data';
import { SUPPORTED_LANGUAGES } from '@/lib/constants';
import { useImpact } from './ImpactProvider';
import { useTranslation } from 'react-i18next';

interface NavbarProps {
  impactStats?: ImpactStats;
}

export default function Navbar({ impactStats }: NavbarProps) {
  const { stats, recentResolution, dailyNews } = useImpact();
  const { t, i18n } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  
  const currentImpact = impactStats || stats;
  // Exclusively show real-world daily news in the top ticker
  const tickerItems = dailyNews && dailyNews.length > 0 ? dailyNews : [
    "📰 Global Markets: Tech indices show steady growth in Q1 2026.",
    "🌍 Climate Action: New international treaty signed for marine protection.",
    "🚀 Space: Commercial lunar mission successfully lands on south pole.",
    "🏛️ Policy: Digital identity standards unified across 40 nations."
  ];
  const items = [...tickerItems, ...tickerItems];

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const changeLanguage = (code: string) => {
    i18n.changeLanguage(code);
    setLangOpen(false);
  };

  const currentLang = SUPPORTED_LANGUAGES.find(l => l.code === i18n.language) || SUPPORTED_LANGUAGES[0];

  const navLinks = [
    { href: '/', label: t('Home') || 'Home' },
    { href: '/submit', label: t('report_issue') },
    { href: '/track', label: t('track_complaint') },
    { href: '/admin', label: 'Admin' },
  ];

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100 }}>

      {/* World News Headlines Ticker */}
      <div style={{ background: 'linear-gradient(90deg,#1e3a8a,#2563eb)', overflow: 'hidden', padding: '6px 0', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{
            flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6,
            padding: '2px 16px', background: 'rgba(255,255,255,0.15)', borderRight: '1px solid rgba(255,255,255,0.2)',
            marginRight: 16, zIndex: 10, position: 'relative'
          }}>
            <Globe size={13} color="#fff" strokeWidth={2.5} />
            <span style={{ fontSize: 11, fontWeight: 800, color: '#fff', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              World News
            </span>
          </div>
          
          <div style={{ overflow: 'hidden', flex: 1, position: 'relative' }}>
            <div className="ticker-track">
              {items.map((item, i) => (
                <span key={i} style={{ fontSize: 11.5, color: '#fff', fontWeight: 600, paddingRight: 80, whiteSpace: 'nowrap', display: 'inline-block' }}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      {currentImpact && (
        <div style={{ background: '#0f172a', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 24, overflowX: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80', display: 'block', boxShadow: '0 0 6px #4ade80' }} />
              <span style={{ fontSize: 11, color: '#64748b' }}>Live System</span>
            </div>
            {[
              { icon: CheckCircle, color: '#10b981', value: currentImpact.resolvedLast24h, label: t('resolved_24h') },
              { icon: Clock,        color: '#f59e0b', value: currentImpact.pendingTotal.toLocaleString(), label: t('active_complaints') },
              { icon: TrendingUp,   color: '#3b82f6', value: currentImpact.resolvedTotal.toLocaleString(), label: t('total_resolved') || 'total resolved' },
              { icon: BarChart3,    color: '#a855f7', value: `${currentImpact.avgResolutionHours}h`, label: t('avg_resolution') || 'avg resolution' },
            ].map(({ icon: Icon, color, value, label }, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                <Icon size={13} color={color} />
                <span style={{ fontSize: 11.5, color: '#94a3b8' }}>
                  <span style={{ color: '#f1f5f9', fontWeight: 700 }}>{value}</span> {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Navbar */}
      <nav style={{
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${scrolled ? '#e2e8f0' : 'transparent'}`,
        boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.04)',
        transition: 'all 0.3s ease',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>

          {/* Logo */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10, flexShrink: 0,
              background: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(37,99,235,0.3)'
            }}>
              <Shield size={18} color="white" />
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', fontFamily: "'Plus Jakarta Sans', sans-serif", lineHeight: 1 }}>
                {t('app_name')}
              </div>
              <div style={{ fontSize: 9.5, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 2 }}>
                {t('tagline')}
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }} className="hidden md:flex">
            {navLinks.map(l => (
              <Link key={l.href} href={l.href} style={{
                padding: '6px 14px', borderRadius: 8, fontSize: 13.5, fontWeight: 500,
                color: '#475569', textDecoration: 'none', transition: 'all 0.15s',
              }}
                onMouseEnter={e => { (e.target as HTMLElement).style.color = '#2563eb'; (e.target as HTMLElement).style.background = '#eff6ff'; }}
                onMouseLeave={e => { (e.target as HTMLElement).style.color = '#475569'; (e.target as HTMLElement).style.background = 'transparent'; }}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>

            {/* Language */}
            <div style={{ position: 'relative' }} ref={langRef}>
              <button onClick={() => setLangOpen(!langOpen)} style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '6px 10px',
                borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer',
                color: '#475569', fontSize: 13, fontWeight: 500, transition: 'background 0.15s',
              }}>
                <Globe size={15} />
                <span>{currentLang.nativeLabel}</span>
                <ChevronDown size={13} style={{ transform: langOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>
              {langOpen && (
                <div style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 6px)', width: 168,
                  background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.12)', padding: '4px', zIndex: 200,
                }} className="animate-scale-in">
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <button key={lang.code} onClick={() => changeLanguage(lang.code)} style={{
                      width: '100%', textAlign: 'left', padding: '8px 12px', borderRadius: 8,
                      border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500,
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      background: currentLang.code === lang.code ? '#eff6ff' : 'transparent',
                      color: currentLang.code === lang.code ? '#2563eb' : '#374151',
                      transition: 'all 0.15s',
                    }}>
                      <span>{lang.nativeLabel}</span>
                      {currentLang.code === lang.code && <CheckCircle size={14} color="#2563eb" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Bell */}
            <button style={{
              position: 'relative', width: 36, height: 36, borderRadius: 8,
              border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s',
            }}>
              <Bell size={16} color="#475569" />
              <span style={{
                position: 'absolute', top: 8, right: 8, width: 6, height: 6,
                borderRadius: '50%', background: '#ef4444', border: '2px solid #fff',
              }} />
            </button>

            {/* Auth / Sign In */}
            <Link href="/auth" style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              padding: '8px 16px', borderRadius: 8, background: '#fff', color: '#0f172a',
              fontSize: 13, fontWeight: 700, border: '1.5px solid #e2e8f0',
              textDecoration: 'none', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { (e.target as HTMLElement).style.borderColor = '#cbd5e1'; (e.target as HTMLElement).style.background = '#f8fafc'; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.borderColor = '#e2e8f0'; (e.target as HTMLElement).style.background = '#fff'; }}
            >
              Sign In
            </Link>

            {/* CTA */}
            <Link href="/submit" className="btn-primary" style={{ fontSize: 13, padding: '8px 18px', display: 'none' }}
              id="navbar-cta">
              Report Issue
            </Link>
            <style>{`@media(min-width:640px){#navbar-cta{display:inline-flex}}`}</style>

            {/* Mobile burger */}
            <button onClick={() => setMobileOpen(!mobileOpen)} style={{
              width: 36, height: 36, borderRadius: 8, border: '1.5px solid #e2e8f0',
              background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }} id="mobile-burger">
              {mobileOpen ? <X size={18} color="#374151" /> : <Menu size={18} color="#374151" />}
            </button>
            <style>{`@media(min-width:768px){#mobile-burger{display:none}}`}</style>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div style={{
            background: '#fff', borderTop: '1px solid #f1f5f9',
            padding: '12px 16px 20px',
          }} className="animate-fade-in-up">
            {navLinks.map(l => (
              <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)} style={{
                display: 'block', padding: '11px 14px', borderRadius: 10, fontSize: 14, fontWeight: 500,
                color: '#374151', textDecoration: 'none', marginBottom: 4, transition: 'all 0.15s',
              }}>
                {l.label}
              </Link>
            ))}
            <Link href="/submit" className="btn-primary" onClick={() => setMobileOpen(false)}
              style={{ marginTop: 8, width: '100%', justifyContent: 'center', display: 'flex' }}>
              🚨 Report an Issue
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
