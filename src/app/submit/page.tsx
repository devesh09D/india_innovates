'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ImageAnalyzer from '@/components/ImageAnalyzer';
import LocationPicker from '@/components/LocationPicker';
import { AIAnalysisResult, Category, LocationData, SeverityLevel } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_ICONS, DEPARTMENT_LABELS, CATEGORY_DEPARTMENT_MAP } from '@/lib/constants';
import { addMockGrievance } from '@/lib/mock-data';
import {
  CheckCircle, AlertCircle, Info, Loader2, ArrowRight, ArrowLeft, Send, Sparkles
} from 'lucide-react';

const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];
const SEVERITIES: SeverityLevel[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const SEV_META = {
  LOW:      { bg: '#ecfdf5', border: '#6ee7b7', activeBg: '#d1fae5', activeBorder: '#059669', text: '#065f46', dot: '#10b981', emoji: '🟢', desc: '14-day SLA' },
  MEDIUM:   { bg: '#fffbeb', border: '#fcd34d', activeBg: '#fef3c7', activeBorder: '#d97706', text: '#92400e', dot: '#f59e0b', emoji: '🟡', desc: '7-day SLA' },
  HIGH:     { bg: '#fff1f2', border: '#fca5a5', activeBg: '#fee2e2', activeBorder: '#dc2626', text: '#991b1b', dot: '#ef4444', emoji: '🔴', desc: '72-hour SLA' },
  CRITICAL: { bg: '#faf5ff', border: '#d8b4fe', activeBg: '#ede9fe', activeBorder: '#7c3aed', text: '#5b21b6', dot: '#7c3aed', emoji: '🟣', desc: '24-hour SLA' },
};

const STEPS = ['Issue Details', 'Location & Media', 'Review & Submit'];

function SubmitContent() {
  const searchParams = useSearchParams();
  const preSelected = searchParams.get('category') as Category | null;

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketNumber, setTicketNumber] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>(preSelected ?? 'POTHOLE');
  const [severity, setSeverity] = useState<SeverityLevel>('MEDIUM');
  const [location, setLocation] = useState<LocationData | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!title.trim()) e.title = 'Title is required';
      else if (title.length < 10) e.title = 'At least 10 characters';
      if (!description.trim()) e.description = 'Description is required';
      else if (description.length < 30) e.description = 'Please add more details (30+ chars)';
    }
    if (s === 2 && !location) e.location = 'Please provide your location';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const next = () => { if (validate(step)) { setStep(s => s + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
  const back = () => { setStep(s => s - 1); setErrors({}); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const handleAI = (res: AIAnalysisResult, files: File[]) => {
    setAiResult(res); setCategory(res.category); setSeverity(res.severity); setUploadedFiles(files);
  };

  const submit = async () => {
    if (!validate(2)) return;
    setSubmitting(true);
    
    try {
      const response = await fetch('/api/grievances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          severityLevel: severity || 'MEDIUM',
          latitude: location!.latitude,
          longitude: location!.longitude,
          address: location!.address,
          ward: location!.ward,
          district: location!.district,
          imageUrls: [], // Image upload logic can be added later
          aiCategory: aiResult?.category,
          aiSeverity: aiResult?.severity,
          aiConfidence: aiResult?.confidence,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Submission failed');
      }

      const data = await response.json();
      setTicketNumber(data.ticketNumber);
      setSubmitted(true);
    } catch (err: any) {
      alert(err.message || 'Failed to submit complaint. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  /* ========== SUCCESS ========== */
  if (submitted) return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Navbar />
      <div style={{ maxWidth: 520, margin: '0 auto', padding: '80px 16px', textAlign: 'center' }}>
        <div className="animate-scale-in card" style={{ padding: '48px 32px' }}>
          <div style={{ width: 88, height: 88, borderRadius: '50%', background: '#ecfdf5', border: '3px solid #a7f3d0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <CheckCircle size={44} color="#059669" />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', marginBottom: 10, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>Complaint Filed!</h1>
          <p style={{ color: '#64748b', fontSize: 15, lineHeight: 1.6, marginBottom: 28 }}>
            Routed to <strong style={{ color: '#2563eb' }}>{DEPARTMENT_LABELS[CATEGORY_DEPARTMENT_MAP[category]]}</strong>. You'll receive updates via WhatsApp.
          </p>
          <div style={{ background: 'linear-gradient(135deg,#eff6ff,#dbeafe)', border: '1.5px solid #bfdbfe', borderRadius: 14, padding: '24px', marginBottom: 24 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#1d4ed8', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Your Ticket Number</p>
            <p style={{ fontFamily: 'monospace', fontSize: 28, fontWeight: 900, color: '#1e3a8a', letterSpacing: '0.05em' }}>{ticketNumber}</p>
            <p style={{ fontSize: 12, color: '#3b82f6', marginTop: 6 }}>Save this to track your complaint</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
            {[
              ['📧', 'Email Sent', 'Confirmation delivered'],
              ['⏱️', 'SLA Assigned', `${severity} severity`],
              ['🏛️', 'Dept. Routed', DEPARTMENT_LABELS[CATEGORY_DEPARTMENT_MAP[category]]],
              ['📲', 'WhatsApp Alert', 'Status updates active'],
            ].map(([icon, label, sub], i) => (
              <div key={i} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: '14px 12px', textAlign: 'left' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{icon}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{label}</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>{sub}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <a href={`/track?ticket=${ticketNumber}`} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
              Track Complaint <ArrowRight size={15} />
            </a>
            <button className="btn-secondary" onClick={() => { setSubmitted(false); setStep(1); setTitle(''); setDescription(''); setLocation(null); setAiResult(null); }}>
              File Another
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  /* ========== FORM ========== */
  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Navbar />

      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg,#1e3a8a,#2563eb)', padding: '40px 16px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#fff', marginBottom: 8, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
          📝 Report a Civic Issue
        </h1>
        <p style={{ color: '#bfdbfe', fontSize: 15 }}>
          AI-powered analysis · GPS location · Smart department routing
        </p>
      </div>

      <div style={{ maxWidth: 720, margin: '-48px auto 0', padding: '0 16px 80px', position: 'relative' }}>

        {/* Progress Steps */}
        <div className="card animate-fade-in" style={{ padding: '24px 28px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 0 }}>
          {STEPS.map((label, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 0 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div className={`step-dot ${step > i + 1 ? 'done' : step === i + 1 ? 'active' : 'pending'}`}>
                  {step > i + 1 ? <CheckCircle size={16} color="#fff" /> : i + 1}
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', color: step === i + 1 ? '#2563eb' : step > i + 1 ? '#059669' : '#94a3b8' }}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div style={{ flex: 1, height: 2, background: step > i + 1 ? 'linear-gradient(90deg,#059669,#10b981)' : '#e2e8f0', margin: '0 12px', marginBottom: 22, borderRadius: 2, transition: 'background 0.5s' }} />
              )}
            </div>
          ))}
        </div>

        {/* ===== STEP 1 ===== */}
        {step === 1 && (
          <div className="card animate-fade-in-up" style={{ padding: '32px 28px' }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 28, fontFamily: "'Plus Jakarta Sans',sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>📄</span>
              Issue Details
            </h2>

            {/* Title */}
            <div style={{ marginBottom: 22 }}>
              <label className="form-label">Issue Title <span style={{ color: '#ef4444' }}>*</span></label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                className="form-input" maxLength={200}
                placeholder="e.g., Large pothole on MG Road causing accidents"
                style={{ borderColor: errors.title ? '#ef4444' : undefined }} />
              {errors.title && <div className="form-error"><AlertCircle size={13} />{errors.title}</div>}
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 5 }}>{title.length}/200</div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 26 }}>
              <label className="form-label">Detailed Description <span style={{ color: '#ef4444' }}>*</span></label>
              <textarea value={description} onChange={e => setDescription(e.target.value)}
                className="form-input" maxLength={2000} rows={4}
                placeholder="Describe the issue — how long it's been there, impact on residents, any previous complaints…"
                style={{ resize: 'none', borderColor: errors.description ? '#ef4444' : undefined }} />
              {errors.description && <div className="form-error"><AlertCircle size={13} />{errors.description}</div>}
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 5 }}>{description.length}/2000</div>
            </div>

            {/* Category */}
            <div style={{ marginBottom: 26 }}>
              <label className="form-label">Category <span style={{ color: '#ef4444' }}>*</span></label>
              {aiResult && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 14px', background: '#faf5ff', border: '1px solid #d8b4fe', borderRadius: 10, marginBottom: 12 }}>
                  <Sparkles size={14} color="#7c3aed" />
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#7c3aed' }}>AI auto-selected category — you can change it below.</span>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 8 }}>
                {CATEGORIES.map(cat => (
                  <button key={cat} type="button" onClick={() => setCategory(cat)} style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 10,
                    border: `1.5px solid ${category === cat ? '#2563eb' : '#e2e8f0'}`,
                    background: category === cat ? '#eff6ff' : '#fff',
                    cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
                    boxShadow: category === cat ? '0 0 0 3px rgba(37,99,235,0.1)' : 'none',
                  }}>
                    <span style={{ fontSize: 20 }}>{CATEGORY_ICONS[cat]}</span>
                    <span style={{ fontSize: 12, fontWeight: 500, color: category === cat ? '#1d4ed8' : '#374151', lineHeight: 1.3 }}>
                      {CATEGORY_LABELS[cat]}
                    </span>
                  </button>
                ))}
              </div>
            </div>



            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={next} className="btn-primary" style={{ padding: '11px 26px' }}>
                Continue <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* ===== STEP 2 ===== */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* AI Image */}
            <div className="card animate-fade-in-up" style={{ padding: '32px 28px' }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 6, fontFamily: "'Plus Jakarta Sans',sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 32, height: 32, borderRadius: 8, background: '#faf5ff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🤖</span>
                AI Image Analysis
              </h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Upload photos for automatic issue detection and severity scoring</p>
              <ImageAnalyzer onAnalysisComplete={handleAI} onFilesChange={setUploadedFiles} />
            </div>

            {/* Location */}
            <div className="card animate-fade-in-up delay-100" style={{ padding: '32px 28px' }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 6, fontFamily: "'Plus Jakarta Sans',sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 32, height: 32, borderRadius: 8, background: '#eff6ff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>📍</span>
                Issue Location <span style={{ color: '#ef4444', fontSize: 16 }}>*</span>
              </h2>
              <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>Auto-detect using GPS or type your address manually</p>
              <LocationPicker location={location} onLocationChange={setLocation} />
              {errors.location && <div className="form-error" style={{ marginTop: 10 }}><AlertCircle size={13} />{errors.location}</div>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button type="button" onClick={back} className="btn-secondary">
                <ArrowLeft size={15} /> Back
              </button>
              <button type="button" onClick={next} className="btn-primary">
                Review <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}

        {/* ===== STEP 3 ===== */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card animate-fade-in-up" style={{ padding: '32px 28px' }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 28, fontFamily: "'Plus Jakarta Sans',sans-serif", display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 32, height: 32, borderRadius: 8, background: '#ecfdf5', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>✅</span>
                Review Your Complaint
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <ReviewRow label="Category" value={`${CATEGORY_ICONS[category]} ${CATEGORY_LABELS[category]}`} />
                  <ReviewRow label="Severity" value={`${SEV_META[severity].emoji} ${severity}`} />
                </div>
                <ReviewRow label="Title" value={title} />
                <ReviewRow label="Description" value={description} />
                {location && <ReviewRow label="Location" value={`📍 ${location.address}${location.ward ? ` · ${location.ward}` : ''}`} />}
                <ReviewRow label="Routed To" value={`🏛️ ${DEPARTMENT_LABELS[CATEGORY_DEPARTMENT_MAP[category]]}`} highlight />
                {uploadedFiles.length > 0 && <ReviewRow label="Attachments" value={`📎 ${uploadedFiles.length} image(s) attached`} />}
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '16px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 12, marginTop: 24 }}>
                <Info size={18} color="#2563eb" style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#1d4ed8', marginBottom: 4 }}>Declaration</p>
                  <p style={{ fontSize: 12.5, color: '#1e40af', lineHeight: 1.6 }}>
                    Submitting false complaints is punishable by law. Your identity is legally linked to this complaint under the Right to Public Services Act.
                  </p>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button type="button" onClick={back} className="btn-secondary"><ArrowLeft size={15} /> Back</button>
              <button type="button" onClick={submit} disabled={submitting} className="btn-success" style={{ padding: '11px 26px' }}>
                {submitting ? <><Loader2 size={16} className="animate-spin" />Submitting…</> : <><Send size={15} />Submit Complaint</>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ReviewRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{ background: highlight ? '#eff6ff' : '#f8fafc', borderRadius: 12, padding: '14px 16px', border: `1px solid ${highlight ? '#bfdbfe' : '#e2e8f0'}` }}>
      <p style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 5 }}>{label}</p>
      <p style={{ fontSize: 14, fontWeight: 600, color: highlight ? '#1d4ed8' : '#0f172a', lineHeight: 1.5 }}>{value}</p>
    </div>
  );
}

export default function SubmitPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={32} color="#2563eb" className="animate-spin" />
      </div>
    }>
      <SubmitContent />
    </Suspense>
  );
}
