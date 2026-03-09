import { Grievance, ImpactStats, RiskCluster } from './types';
import { CATEGORY_DEPARTMENT_MAP, SLA_HOURS } from './constants';

// Mock data for demonstration purposes
// Replace with real DB queries via Prisma in production

let mockGrievances: Grievance[] = [
  {
    id: 'grv_001',
    ticketNumber: 'TKT-2024-001',
    title: 'Large pothole on MG Road causing accidents',
    description: 'A massive pothole has appeared on MG Road near Alankar Theatre. Several two-wheelers have met with accidents.',
    category: 'POTHOLE',
    severityLevel: 'HIGH',
    status: 'IN_PROGRESS',
    department: 'PWD',
    latitude: 18.5204,
    longitude: 73.8567,
    address: 'MG Road, Near Alankar Theatre, Pune, Maharashtra',
    ward: 'Shivajinagar',
    district: 'Pune',
    state: 'Maharashtra',
    imageUrls: [],
    documentUrls: [],
    aiCategory: 'POTHOLE',
    aiSeverity: 'HIGH',
    aiConfidence: 0.94,
    slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    upvotes: 47,
    statusHistory: [
      { id: 'sh1', status: 'PENDING', note: 'Complaint received', createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'sh2', status: 'ACKNOWLEDGED', note: 'Complaint acknowledged by PWD', createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), department: 'PWD' },
      { id: 'sh3', status: 'ASSIGNED', note: 'Assigned to zone 3 repair team', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), department: 'PWD' },
      { id: 'sh4', status: 'IN_PROGRESS', note: 'Repair works started', updatedBy: 'Officer Rahul Sharma', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), department: 'PWD' },
    ],
    citizenId: 'ctz_001',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'grv_002',
    ticketNumber: 'TKT-2024-002',
    title: 'Sewage overflow near residential colony',
    description: 'Sewage water is overflowing onto the street near Kothrud colony, creating health hazard for residents.',
    category: 'SEWAGE',
    severityLevel: 'CRITICAL',
    status: 'RESOLVED',
    department: 'WATER_BOARD',
    latitude: 18.5089,
    longitude: 73.8259,
    address: 'Kothrud Colony, Kothrud, Pune, Maharashtra',
    ward: 'Kothrud',
    district: 'Pune',
    state: 'Maharashtra',
    imageUrls: [],
    documentUrls: [],
    aiCategory: 'SEWAGE',
    aiSeverity: 'CRITICAL',
    aiConfidence: 0.91,
    upvotes: 89,
    resolvedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    statusHistory: [
      { id: 'sh5', status: 'PENDING', note: 'Complaint received', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'sh6', status: 'ACKNOWLEDGED', note: 'Emergency acknowledged', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString() },
      { id: 'sh7', status: 'IN_PROGRESS', note: 'Emergency repair team dispatched', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
      { id: 'sh8', status: 'RESOLVED', note: 'Sewer line repaired and cleaned. Area sanitized.', createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), department: 'WATER_BOARD' },
    ],
    citizenId: 'ctz_002',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'grv_003',
    ticketNumber: 'TKT-2024-003',
    title: 'Street lights not functioning for 2 months',
    description: 'Multiple street lights on Baner Road have been non-functional for over 2 months causing safety issues at night.',
    category: 'STREET_LIGHT',
    severityLevel: 'MEDIUM',
    status: 'PENDING',
    latitude: 18.5590,
    longitude: 73.7868,
    address: 'Baner Road, Baner, Pune, Maharashtra',
    ward: 'Baner',
    district: 'Pune',
    state: 'Maharashtra',
    imageUrls: [],
    documentUrls: [],
    aiCategory: 'STREET_LIGHT',
    aiSeverity: 'MEDIUM',
    aiConfidence: 0.88,
    slaDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    upvotes: 23,
    statusHistory: [
      { id: 'sh9', status: 'PENDING', note: 'Complaint received', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
    ],
    citizenId: 'ctz_001',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export function getMockGrievances(): Grievance[] {
  return mockGrievances;
}

export function getMockGrievanceById(id: string): Grievance | undefined {
  return mockGrievances.find((g) => g.id === id || g.ticketNumber === id);
}

export function addMockGrievance(g: Omit<Grievance, 'id' | 'ticketNumber' | 'statusHistory' | 'upvotes' | 'createdAt' | 'updatedAt'>): Grievance {
  const newG: Grievance = {
    ...g,
    id: `grv_${Date.now()}`,
    ticketNumber: `TKT-2024-${String(mockGrievances.length + 1).padStart(3, '0')}`,
    upvotes: 0,
    slaDeadline: new Date(Date.now() + SLA_HOURS[g.severityLevel] * 60 * 60 * 1000).toISOString(),
    statusHistory: [
      {
        id: `sh_${Date.now()}`,
        status: 'PENDING',
        note: 'Complaint submitted successfully',
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  mockGrievances = [newG, ...mockGrievances];
  return newG;
}

export function getMockImpactStats(): ImpactStats {
  return {
    resolvedLast24h: 47,
    resolvedTotal: 12847,
    pendingTotal: 3291,
    avgResolutionHours: 38.5,
  };
}

export function getMockRiskClusters(): RiskCluster[] {
  return [
    {
      id: 'rc_001',
      latitude: 18.5204,
      longitude: 73.8567,
      radius: 500,
      category: 'POTHOLE',
      riskScore: 0.87,
      issueCount: 24,
      label: 'MG Road Cluster',
    },
    {
      id: 'rc_002',
      latitude: 18.4655,
      longitude: 73.8710,
      radius: 700,
      category: 'SEWAGE',
      riskScore: 0.79,
      issueCount: 18,
      label: 'Hadapsar Drainage Zone',
    },
    {
      id: 'rc_003',
      latitude: 18.5590,
      longitude: 73.7868,
      radius: 400,
      category: 'STREET_LIGHT',
      riskScore: 0.65,
      issueCount: 12,
      label: 'Baner Light Outage Zone',
    },
  ];
}

export const RESOLVED_SOLUTIONS_TICKER = [
  '✅ Pothole on FC Road, Pune – Repaired in 18 hours',
  '✅ Sewage overflow in Kothrud – Resolved in 6 hours',
  '✅ Street lights on Baner Road – Fixed in 3 days',
  '✅ Water supply disruption in Hadapsar – Restored in 12 hours',
  '✅ Garbage clearance in Shivajinagar – Completed same day',
  '✅ Electricity fault in Aundh – Resolved in 4 hours',
  '✅ Road damage in Wakad – Repaired in 2 days',
  '✅ Air quality complaint in Bhosari – Action taken in 24 hours',
];
