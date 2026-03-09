'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Loader2, Sparkles, AlertCircle, CheckCircle, FileImage } from 'lucide-react';
import { AIAnalysisResult } from '@/lib/types';
import { CATEGORY_LABELS, CATEGORY_ICONS, DEPARTMENT_LABELS } from '@/lib/constants';

const SEV_COLORS: Record<string, string> = {
  LOW: '#059669', MEDIUM: '#d97706', HIGH: '#dc2626', CRITICAL: '#7c3aed',
};

interface ImageAnalyzerProps {
  onAnalysisComplete: (result: AIAnalysisResult, files: File[]) => void;
  onFilesChange?: (files: File[]) => void;
}

export default function ImageAnalyzer({ onAnalysisComplete, onFilesChange }: ImageAnalyzerProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hoveredDrop, setHoveredDrop] = useState(false);

  const onDrop = useCallback((accepted: File[]) => {
    const added = accepted.slice(0, 5 - files.length);
    const newPreviews = added.map(f => URL.createObjectURL(f));
    const updatedFiles = [...files, ...added];
    const updatedPreviews = [...previews, ...newPreviews];
    setFiles(updatedFiles);
    setPreviews(updatedPreviews);
    onFilesChange?.(updatedFiles);
    setResult(null);
    setError(null);
  }, [files, previews, onFilesChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 5,
    maxSize: 10 * 1024 * 1024,
  });

  const removeFile = (i: number) => {
    URL.revokeObjectURL(previews[i]);
    const nf = files.filter((_, idx) => idx !== i);
    const np = previews.filter((_, idx) => idx !== i);
    setFiles(nf); setPreviews(np); onFilesChange?.(nf);
    if (!nf.length) setResult(null);
  };

  const analyze = async () => {
    if (!files.length) return;
    setAnalyzing(true); setError(null);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('images', f));
      const res = await fetch('/api/analyze-image', { method: 'POST', body: fd });
      if (!res.ok) throw new Error();
      const data: AIAnalysisResult = await res.json();
      setResult(data);
      onAnalysisComplete(data, files);
    } catch {
      setError('AI analysis unavailable. You can still submit manually.');
    } finally {
      setAnalyzing(false);
    }
  };

  const dropStyle: React.CSSProperties = {
    border: `2px dashed ${isDragActive || hoveredDrop ? '#3b82f6' : '#d1d5db'}`,
    borderRadius: 14,
    padding: '2.5rem 1.5rem',
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    gap: 12, cursor: 'pointer', transition: 'all 0.25s ease',
    background: isDragActive || hoveredDrop ? '#eff6ff' : '#fafafa',
    textAlign: 'center',
    transform: isDragActive ? 'scale(1.02)' : 'scale(1)',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Dropzone */}
      <div {...getRootProps()}
        style={dropStyle}
        onMouseEnter={() => setHoveredDrop(true)}
        onMouseLeave={() => setHoveredDrop(false)}>
        <input {...getInputProps()} />
        <div style={{ width: 56, height: 56, borderRadius: 14, background: isDragActive ? '#dbeafe' : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #bfdbfe' }}>
          <Upload size={26} color="#2563eb" />
        </div>
        <div>
          <p style={{ fontWeight: 700, color: '#0f172a', fontSize: 14, marginBottom: 4 }}>
            {isDragActive ? 'Drop your images here…' : 'Drag & drop images here'}
          </p>
          <p style={{ fontSize: 12.5, color: '#64748b' }}>
            or <span style={{ color: '#2563eb', fontWeight: 600 }}>click to browse</span> · JPG, PNG, WebP · max 10MB · up to 5 files
          </p>
        </div>
      </div>

      {/* Previews */}
      {previews.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(130px,1fr))', gap: 10 }}>
          {previews.map((src, i) => (
            <div key={i} style={{ position: 'relative', aspectRatio: '4/3', borderRadius: 12, overflow: 'hidden', border: '2px solid #e2e8f0', background: '#f1f5f9' }}
              className="group">
              <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <button type="button" onClick={() => removeFile(i)} style={{
                position: 'absolute', top: 6, right: 6, width: 26, height: 26, borderRadius: '50%',
                background: 'rgba(255,255,255,0.95)', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              }}>
                <X size={13} color="#374151" />
              </button>
              <div style={{ position: 'absolute', bottom: 5, left: 6, display: 'flex', alignItems: 'center', gap: 3 }}>
                <FileImage size={11} color="rgba(255,255,255,0.9)" />
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>{(files[i]?.size / 1024).toFixed(0)}KB</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Analyse button */}
      {files.length > 0 && !result && (
        <button type="button" onClick={analyze} disabled={analyzing} style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          padding: '13px', borderRadius: 12, border: 'none', cursor: analyzing ? 'not-allowed' : 'pointer',
          background: analyzing ? '#94a3b8' : 'linear-gradient(135deg,#7c3aed,#2563eb)',
          color: '#fff', fontWeight: 700, fontSize: 14, fontFamily: 'inherit',
          boxShadow: analyzing ? 'none' : '0 4px 16px rgba(124,58,237,0.3)',
          transition: 'all 0.2s', opacity: analyzing ? 0.75 : 1,
        }}>
          {analyzing ? <><Loader2 size={16} className="animate-spin" />Analyzing with Gemini AI…</> : <><Sparkles size={16} />Analyze with AI · Auto-fill Category & Severity</>}
        </button>
      )}

      {/* Error */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 10, fontSize: 13, color: '#dc2626' }}>
          <AlertCircle size={15} />
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="animate-scale-in" style={{ background: 'linear-gradient(135deg,#faf5ff,#eff6ff)', border: '2px solid #c4b5fd', borderRadius: 14, padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={18} color="#fff" />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 800, color: '#5b21b6', fontSize: 13 }}>AI Analysis Complete</p>
              <p style={{ fontSize: 11.5, color: '#7c3aed' }}>{Math.round(result.confidence * 100)}% confidence</p>
            </div>
            <CheckCircle size={20} color="#059669" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <div style={{ background: 'rgba(255,255,255,0.7)', borderRadius: 10, padding: '12px 14px' }}>
              <p style={{ fontSize: 10.5, color: '#64748b', fontWeight: 600, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Category</p>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 5 }}>
                <span>{CATEGORY_ICONS[result.category]}</span>{CATEGORY_LABELS[result.category]}
              </p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.7)', borderRadius: 10, padding: '12px 14px' }}>
              <p style={{ fontSize: 10.5, color: '#64748b', fontWeight: 600, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Severity</p>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', background: SEV_COLORS[result.severity], padding: '4px 12px', borderRadius: 999, display: 'inline-block' }}>
                {result.severity}
              </span>
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.7)', borderRadius: 10, padding: '12px 14px', marginBottom: 10 }}>
            <p style={{ fontSize: 10.5, fontWeight: 600, color: '#64748b', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Suggested Department</p>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#1d4ed8' }}>{DEPARTMENT_LABELS[result.suggestedDepartment]}</p>
          </div>
          <p style={{ fontSize: 12.5, color: '#5b21b6', background: 'rgba(255,255,255,0.7)', borderRadius: 10, padding: '10px 14px', lineHeight: 1.5 }}>
            <strong>AI: </strong>{result.description}
          </p>
          <p style={{ fontSize: 12, color: '#059669', textAlign: 'center', marginTop: 12, fontWeight: 600 }}>
            ✅ Form fields have been auto-filled based on this analysis.
          </p>
        </div>
      )}
    </div>
  );
}
