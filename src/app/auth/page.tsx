'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import {
  Shield, User, Building2, HardHat, Eye, EyeOff,
  Phone, Mail, Lock, IdCard, MapPin, ChevronRight,
  ArrowLeft, Loader2, CheckCircle, AlertCircle
} from 'lucide-react';

/* ─── Types ─── */
type Role = 'citizen' | 'department' | 'fieldman';
type Mode = 'login' | 'signup';

/* ─── Role Config ─── */
const ROLES = [
  {
    id: 'citizen' as Role,
    label: 'Citizen',
    sublabel: 'Report & track civic issues',
    icon: User,
    gradient: 'linear-gradient(135deg,#2563eb,#1d4ed8)',
    lightBg: '#eff6ff',
    border: '#bfdbfe',
    text: '#1d4ed8',
    emoji: '👤',
  },
  {
    id: 'department' as Role,
    label: 'Department',
    sublabel: 'Manage & resolve grievances',
    icon: Building2,
    gradient: 'linear-gradient(135deg,#7c3aed,#5b21b6)',
    lightBg: '#f5f3ff',
    border: '#c4b5fd',
    text: '#5b21b6',
    emoji: '🏛️',
  },
  {
    id: 'fieldman' as Role,
    label: 'Field Officer',
    sublabel: 'On-ground issue resolution',
    icon: HardHat,
    gradient: 'linear-gradient(135deg,#059669,#047857)',
    lightBg: '#ecfdf5',
    border: '#6ee7b7',
    text: '#047857',
    emoji: '🦺',
  },
] as const;

const DEPARTMENTS = [
  'Public Works Dept. (PWD)',
  'Water & Sanitation Board',
  'Electricity Dept.',
  'Sanitation & Waste Mgmt.',
  'Municipal Corporation',
  'Traffic Police',
  'Environment Dept.',
];

const ZONES = [
  'Zone A – Central',
  'Zone B – North',
  'Zone C – South',
  'Zone D – East',
  'Zone E – West',
  'Zone F – Suburban',
];

export default function AuthPage() {
  const [role, setRole] = useState<Role>('citizen');
  const [mode, setMode] = useState<Mode>('login');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  /* ─── Form State ─── */
  const [form, setForm] = useState({
    fullName: '', phone: '', email: '', password: '', confirmPwd: '',
    aadhaar: '', employeeId: '', department: '', zone: '', officialEmail: '',
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const activeRole = ROLES.find(r => r.id === role)!;

  const validate = () => {
    const e: Record<string, string> = {};
    if (mode === 'signup') {
      if (!form.fullName.trim()) e.fullName = 'Full name is required';
      if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
      if (form.password !== form.confirmPwd) e.confirmPwd = 'Passwords do not match';
    }
    if (role === 'citizen') {
      if (!form.phone.match(/^\d{10}$/)) e.phone = 'Enter a valid 10-digit number';
    }
    if (role === 'department') {
      if (!form.employeeId.trim()) e.employeeId = 'Employee ID is required';
    }
    if (role === 'fieldman') {
      if (!form.employeeId.trim()) e.employeeId = 'Employee ID is required';
    }
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      if (mode === 'signup') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, role }),
        });
        const data = await res.json();
        
        if (!res.ok) {
          setErrors({ form: data.error || 'Failed to create account.' });
          setLoading(false);
          return;
        }

        // Auto login
        await signIn('credentials', {
          redirect: false,
          role,
          identifier: role === 'citizen' ? form.phone : (role === 'department' ? form.officialEmail : form.email),
          password: form.password,
        });
      } else {
        // Login mode
        const identifier = role === 'citizen' ? form.phone : form.email;
        const res = await signIn('credentials', {
          redirect: false,
          role,
          identifier,
          password: form.password,
        });

        if (res?.error) {
          setErrors({ form: 'Invalid credentials. Please try again.' });
          setLoading(false);
          return;
        }
      }
      
      setSuccess(true);
    } catch (err: any) {
      setErrors({ form: 'Something went wrong. Please try again.' });
    }
    setLoading(false);
  };

  /* ─── Success Screen ─── */
  if (success) {
    return (
      <PageShell>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: '#ecfdf5', border: '3px solid #6ee7b7',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px',
          }}>
            <CheckCircle size={42} color="#059669" />
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 10, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
            {mode === 'signup' ? 'Account Created!' : 'Welcome Back!'}
          </h2>
          <p style={{ color: '#64748b', fontSize: 15, marginBottom: 8 }}>
            {mode === 'signup'
              ? `Your ${activeRole.label} account has been created.`
              : `Signed in as ${activeRole.label} successfully.`}
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 18px', borderRadius: 999, marginBottom: 32, background: activeRole.lightBg, border: `1px solid ${activeRole.border}` }}>
            <span style={{ fontSize: 20 }}>{activeRole.emoji}</span>
            <span style={{ fontWeight: 700, color: activeRole.text, fontSize: 14 }}>{activeRole.label} Portal</span>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <a href="/" style={{ ...btnPrimaryStyle(activeRole.gradient), textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              Go to Dashboard <ChevronRight size={16} />
            </a>
            <button onClick={() => { setSuccess(false); setForm({ fullName: '', phone: '', email: '', password: '', confirmPwd: '', aadhaar: '', employeeId: '', department: '', zone: '', officialEmail: '' }); }} style={btnGhostStyle}>
              Back
            </button>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      {/* Role Selector */}
      <div style={{ marginBottom: 32 }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'center', marginBottom: 14 }}>
          Sign in as
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
          {ROLES.map(r => {
            const active = role === r.id;
            return (
              <button key={r.id} type="button" onClick={() => { setRole(r.id); setErrors({}); }} style={{
                padding: '14px 10px', borderRadius: 14, cursor: 'pointer', transition: 'all 0.2s',
                border: `2px solid ${active ? r.text : '#e2e8f0'}`,
                background: active ? r.lightBg : '#ffffff',
                boxShadow: active ? `0 0 0 4px ${r.border}50` : '0 1px 3px rgba(0,0,0,0.06)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: active ? r.gradient : '#f8fafc',
                  boxShadow: active ? `0 4px 12px ${r.border}` : 'none',
                  transition: 'all 0.2s',
                }}>
                  <r.icon size={20} color={active ? '#fff' : '#94a3b8'} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: active ? r.text : '#374151', margin: 0 }}>{r.label}</p>
                  <p style={{ fontSize: 10, color: active ? r.text : '#94a3b8', opacity: 0.85, lineHeight: 1.3 }}>{r.sublabel}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode Toggle */}
      <div style={{ display: 'flex', background: '#f8fafc', borderRadius: 12, padding: 4, border: '1.5px solid #e2e8f0', marginBottom: 28 }}>
        {(['login', 'signup'] as Mode[]).map(m => (
          <button key={m} type="button" onClick={() => { setMode(m); setErrors({}); }} style={{
            flex: 1, padding: '9px', borderRadius: 9, border: 'none', cursor: 'pointer',
            fontWeight: 700, fontSize: 13.5, fontFamily: 'inherit', transition: 'all 0.2s',
            background: mode === m ? activeRole.gradient : 'transparent',
            color: mode === m ? '#fff' : '#64748b',
            boxShadow: mode === m ? '0 2px 8px rgba(0,0,0,0.15)' : 'none',
          }}>
            {m === 'login' ? '🔐 Sign In' : '✨ Create Account'}
          </button>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {errors.form && (
          <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, color: '#ef4444', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertCircle size={15} /> {errors.form}
          </div>
        )}

        {/* ── SIGNUP fields ── */}
        {mode === 'signup' && <>
          <InputField id="fullName" label="Full Name" icon={<User size={15} color="#94a3b8" />}
            placeholder="Your full legal name" value={form.fullName} onChange={set('fullName')} error={errors.fullName} />

          {role === 'citizen' && (
            <InputField id="aadhaar" label="Aadhaar / NID (Optional)" icon={<IdCard size={15} color="#94a3b8" />}
              placeholder="12-digit Aadhaar number" value={form.aadhaar} onChange={set('aadhaar')} type="tel" />
          )}
          {role === 'department' && (<>
            <SelectField id="department" label="Department" icon={<Building2 size={15} color="#94a3b8" />}
              value={form.department} onChange={set('department')} options={DEPARTMENTS} error={errors.department} />
            <InputField id="officialEmail" label="Official Email" icon={<Mail size={15} color="#94a3b8" />}
              placeholder="yourname@gov.in" value={form.officialEmail} onChange={set('officialEmail')} type="email" />
          </>)}
          {role === 'fieldman' && (
            <SelectField id="zone" label="Assigned Zone" icon={<MapPin size={15} color="#94a3b8" />}
              value={form.zone} onChange={set('zone')} options={ZONES} error={errors.zone} />
          )}
        </>}

        {/* ── Employee ID (dept + field) ── */}
        {(role === 'department' || role === 'fieldman') && (
          <InputField id="employeeId"
            label={role === 'department' ? 'Employee / Officer ID' : 'Field Officer ID'}
            icon={<IdCard size={15} color="#94a3b8" />}
            placeholder={role === 'department' ? 'e.g. EMP-2024-0012' : 'e.g. FO-ZONE-A-007'}
            value={form.employeeId} onChange={set('employeeId')} error={errors.employeeId} />
        )}

        {/* ── Phone (citizen) ── */}
        {role === 'citizen' && (
          <InputField id="phone" label="Mobile Number" icon={<Phone size={15} color="#94a3b8" />}
            placeholder="10-digit mobile number" value={form.phone} onChange={set('phone')} type="tel" error={errors.phone}
            prefix="+91" />
        )}

        {/* ── Email (dept login / signup others) ── */}
        {(role !== 'citizen') && mode === 'login' && (
          <InputField id="email" label="Email Address" icon={<Mail size={15} color="#94a3b8" />}
            placeholder="your@email.com" value={form.email} onChange={set('email')} type="email" />
        )}
        {role === 'citizen' && mode === 'signup' && (
          <InputField id="email" label="Email (Optional)" icon={<Mail size={15} color="#94a3b8" />}
            placeholder="your@email.com" value={form.email} onChange={set('email')} type="email" />
        )}

        {/* ── Password ── */}
        <div>
          <label style={labelStyle}>Password <span style={{ color: '#ef4444' }}>*</span></label>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
              <Lock size={15} color="#94a3b8" />
            </div>
            <input type={showPwd ? 'text' : 'password'} value={form.password} onChange={set('password')}
              placeholder="Minimum 8 characters"
              style={{ ...inputStyle, paddingLeft: 38, paddingRight: 44, borderColor: errors.password ? '#ef4444' : '#e2e8f0' }} />
            <button type="button" onClick={() => setShowPwd(v => !v)} style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer', padding: 2,
            }}>
              {showPwd ? <EyeOff size={16} color="#94a3b8" /> : <Eye size={16} color="#94a3b8" />}
            </button>
          </div>
          {errors.password && <ErrorMsg>{errors.password}</ErrorMsg>}
          {/* Strength indicator (signup) */}
          {mode === 'signup' && form.password && (
            <div style={{ marginTop: 8, display: 'flex', gap: 4 }}>
              {[1, 2, 3, 4].map(i => {
                const strength = form.password.length >= 12 ? 4 : form.password.length >= 10 ? 3 : form.password.length >= 8 ? 2 : 1;
                const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#059669'];
                return (
                  <div key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i <= strength ? colors[strength - 1] : '#e2e8f0', transition: 'background 0.3s' }} />
                );
              })}
              <span style={{ fontSize: 10.5, color: '#64748b', marginLeft: 6, alignSelf: 'center' }}>
                {form.password.length >= 12 ? 'Strong' : form.password.length >= 10 ? 'Good' : form.password.length >= 8 ? 'Fair' : 'Weak'}
              </span>
            </div>
          )}
        </div>

        {/* ── Confirm Password ── */}
        {mode === 'signup' && (
          <div>
            <label style={labelStyle}>Confirm Password <span style={{ color: '#ef4444' }}>*</span></label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input type={showPwd ? 'text' : 'password'} value={form.confirmPwd} onChange={set('confirmPwd')}
                placeholder="Repeat your password"
                style={{ ...inputStyle, paddingLeft: 38, borderColor: errors.confirmPwd ? '#ef4444' : '#e2e8f0' }} />
            </div>
            {errors.confirmPwd && <ErrorMsg>{errors.confirmPwd}</ErrorMsg>}
          </div>
        )}

        {/* Forgot password */}
        {mode === 'login' && (
          <div style={{ textAlign: 'right', marginTop: -8 }}>
            <a href="#" style={{ fontSize: 13, color: activeRole.text, fontWeight: 600, textDecoration: 'none' }}>
              Forgot password?
            </a>
          </div>
        )}

        {/* Signup terms */}
        {mode === 'signup' && (
          <p style={{ fontSize: 12, color: '#64748b', textAlign: 'center', lineHeight: 1.6 }}>
            By creating an account you agree to our{' '}
            <a href="#" style={{ color: activeRole.text, fontWeight: 600, textDecoration: 'none' }}>Terms of Service</a>{' '}
            and{' '}
            <a href="#" style={{ color: activeRole.text, fontWeight: 600, textDecoration: 'none' }}>Privacy Policy</a>
          </p>
        )}

        {/* Submit */}
        <button type="submit" disabled={loading} style={{
          ...btnPrimaryStyle(activeRole.gradient),
          width: '100%', marginTop: 4, fontSize: 15, padding: '13px',
          opacity: loading ? 0.8 : 1, cursor: loading ? 'not-allowed' : 'pointer',
        }}>
          {loading
            ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Processing…</>
            : mode === 'login'
              ? <>{activeRole.emoji} Sign In as {activeRole.label} <ChevronRight size={16} /></>
              : <>✨ Create {activeRole.label} Account <ChevronRight size={16} /></>
          }
        </button>
      </form>

      {/* Switch mode */}
      <p style={{ textAlign: 'center', marginTop: 22, fontSize: 14, color: '#64748b' }}>
        {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
        <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErrors({}); }} style={{
          background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, color: activeRole.text, fontSize: 14, fontFamily: 'inherit', padding: 0,
        }}>
          {mode === 'login' ? 'Sign up' : 'Sign in'}
        </button>
      </p>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </PageShell>
  );
}

/* ─── Helper Components ─── */
function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f0f4f8' }}>

      {/* Top bar */}
      <div style={{ background: 'linear-gradient(90deg,#0f172a,#1e3a8a)', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={17} color="#fff" />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#f1f5f9', fontFamily: "'Plus Jakarta Sans',sans-serif", lineHeight: 1 }}>PS-CRM</div>
            <div style={{ fontSize: 9.5, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Civic Redressal</div>
          </div>
        </a>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748b', textDecoration: 'none', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back to home
        </a>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px 60px' }}>
        <div style={{ width: '100%', maxWidth: 480 }}>

          {/* Logo + Title */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 60, height: 60, borderRadius: 16, background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', boxShadow: '0 8px 24px rgba(37,99,235,0.35)', marginBottom: 16 }}>
              <Shield size={28} color="#fff" />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 900, color: '#0f172a', fontFamily: "'Plus Jakarta Sans',sans-serif", letterSpacing: '-0.03em', marginBottom: 6 }}>
              PS-CRM Portal
            </h1>
            <p style={{ fontSize: 14, color: '#64748b' }}>Government of India · Civic Redressal Platform</p>
          </div>

          {/* Card */}
          <div style={{ background: '#fff', borderRadius: 20, padding: '32px', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05)' }}>
            {children}
          </div>

          {/* Security note */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 20 }}>
            <Shield size={13} color="#94a3b8" />
            <span style={{ fontSize: 12, color: '#94a3b8' }}>256-bit RSA encrypted · CERT-IN compliant · Data hosted in India</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function InputField({
  id, label, icon, placeholder, value, onChange, type = 'text', error, prefix,
}: {
  id: string; label: string; icon: React.ReactNode; placeholder: string;
  value: string; onChange: React.ChangeEventHandler<HTMLInputElement>;
  type?: string; error?: string; prefix?: string;
}) {
  return (
    <div>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      <div style={{ position: 'relative', display: 'flex' }}>
        {prefix && (
          <span style={{ position: 'absolute', left: 36, top: '50%', transform: 'translateY(-50%)', fontSize: 13.5, fontWeight: 500, color: '#374151', pointerEvents: 'none' }}>
            {prefix}
          </span>
        )}
        <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>{icon}</div>
        <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder}
          style={{ ...inputStyle, paddingLeft: prefix ? 58 : 36, borderColor: error ? '#ef4444' : '#e2e8f0', flex: 1 }} />
      </div>
      {error && <ErrorMsg>{error}</ErrorMsg>}
    </div>
  );
}

function SelectField({
  id, label, icon, value, onChange, options, error,
}: {
  id: string; label: string; icon: React.ReactNode;
  value: string; onChange: React.ChangeEventHandler<HTMLSelectElement>;
  options: string[]; error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      <div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>{icon}</div>
        <select id={id} value={value} onChange={onChange} style={{ ...inputStyle, paddingLeft: 36, appearance: 'none', borderColor: error ? '#ef4444' : '#e2e8f0' }}>
          <option value="">Select…</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
      {error && <ErrorMsg>{error}</ErrorMsg>}
    </div>
  );
}

function ErrorMsg({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#ef4444', fontSize: 12, marginTop: 5 }}>
      <AlertCircle size={12} />{children}
    </div>
  );
}

/* ─── Shared Styles ─── */
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '11px 14px', borderRadius: 10,
  border: '1.5px solid #e2e8f0', background: '#fafafa',
  color: '#0f172a', fontSize: 14, fontFamily: 'inherit',
  outline: 'none', transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 12.5, fontWeight: 700, color: '#374151',
  marginBottom: 6, letterSpacing: '0.01em',
};

const btnPrimaryStyle = (gradient: string): React.CSSProperties => ({
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
  padding: '11px 22px', background: gradient, color: '#fff',
  fontWeight: 700, fontSize: 14, fontFamily: 'inherit',
  borderRadius: 11, border: 'none', cursor: 'pointer',
  boxShadow: '0 4px 14px rgba(0,0,0,0.2)', transition: 'all 0.2s',
});

const btnGhostStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
  padding: '11px 22px', background: '#fff', color: '#374151',
  fontWeight: 700, fontSize: 14, fontFamily: 'inherit',
  borderRadius: 11, border: '1.5px solid #e2e8f0', cursor: 'pointer',
  transition: 'all 0.2s',
};
