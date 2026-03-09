import { Category, Department, GrievanceStatus, SeverityLevel } from './types';

export const CATEGORY_LABELS: Record<Category, string> = {
  POTHOLE: 'Pothole / Road Damage',
  SEWAGE: 'Sewage / Drainage',
  WATER_SUPPLY: 'Water Supply',
  ELECTRICITY: 'Electricity',
  GARBAGE: 'Garbage / Waste',
  STREET_LIGHT: 'Street Light',
  PUBLIC_PROPERTY: 'Public Property',
  NOISE_POLLUTION: 'Noise Pollution',
  AIR_QUALITY: 'Air Quality',
  OTHER: 'Other',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  POTHOLE: '🕳️',
  SEWAGE: '🚰',
  WATER_SUPPLY: '💧',
  ELECTRICITY: '⚡',
  GARBAGE: '🗑️',
  STREET_LIGHT: '💡',
  PUBLIC_PROPERTY: '🏛️',
  NOISE_POLLUTION: '🔊',
  AIR_QUALITY: '🌫️',
  OTHER: '📋',
};

export const DEPARTMENT_LABELS: Record<Department, string> = {
  PWD: 'Public Works Dept.',
  WATER_BOARD: 'Water Board',
  ELECTRICITY_DEPT: 'Electricity Dept.',
  SANITATION: 'Sanitation',
  MUNICIPAL_CORP: 'Municipal Corporation',
  TRAFFIC_POLICE: 'Traffic Police',
  ENVIRONMENT: 'Environment Dept.',
  OTHER: 'Other',
};

export const CATEGORY_DEPARTMENT_MAP: Record<Category, Department> = {
  POTHOLE: 'PWD',
  SEWAGE: 'WATER_BOARD',
  WATER_SUPPLY: 'WATER_BOARD',
  ELECTRICITY: 'ELECTRICITY_DEPT',
  GARBAGE: 'SANITATION',
  STREET_LIGHT: 'ELECTRICITY_DEPT',
  PUBLIC_PROPERTY: 'MUNICIPAL_CORP',
  NOISE_POLLUTION: 'TRAFFIC_POLICE',
  AIR_QUALITY: 'ENVIRONMENT',
  OTHER: 'OTHER',
};

export const SLA_HOURS: Record<SeverityLevel, number> = {
  CRITICAL: 24,
  HIGH: 72,
  MEDIUM: 168,   // 7 days
  LOW: 336,      // 14 days
};

export const STATUS_LABELS: Record<GrievanceStatus, string> = {
  PENDING: 'Pending',
  ACKNOWLEDGED: 'Acknowledged',
  IN_REVIEW: 'Under Review',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
  REJECTED: 'Rejected',
};

export const STATUS_ORDER: GrievanceStatus[] = [
  'PENDING',
  'ACKNOWLEDGED',
  'IN_REVIEW',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
];

export const SEVERITY_COLORS: Record<SeverityLevel, string> = {
  LOW: '#22c55e',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
  CRITICAL: '#7c3aed',
};

export const STATUS_COLORS: Record<GrievanceStatus, string> = {
  PENDING: '#94a3b8',
  ACKNOWLEDGED: '#3b82f6',
  IN_REVIEW: '#8b5cf6',
  ASSIGNED: '#f59e0b',
  IN_PROGRESS: '#f97316',
  RESOLVED: '#10b981',
  CLOSED: '#6b7280',
  REJECTED: '#ef4444',
};

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
];
