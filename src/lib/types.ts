export type GrievanceStatus =
  | 'PENDING'
  | 'ACKNOWLEDGED'
  | 'IN_REVIEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REJECTED';

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type Category =
  | 'POTHOLE'
  | 'SEWAGE'
  | 'WATER_SUPPLY'
  | 'ELECTRICITY'
  | 'GARBAGE'
  | 'STREET_LIGHT'
  | 'PUBLIC_PROPERTY'
  | 'NOISE_POLLUTION'
  | 'AIR_QUALITY'
  | 'OTHER';

export type Department =
  | 'PWD'
  | 'WATER_BOARD'
  | 'ELECTRICITY_DEPT'
  | 'SANITATION'
  | 'MUNICIPAL_CORP'
  | 'TRAFFIC_POLICE'
  | 'ENVIRONMENT'
  | 'OTHER';

export interface StatusHistoryEntry {
  id: string;
  status: GrievanceStatus;
  note?: string;
  department?: Department;
  updatedBy?: string;
  createdAt: string;
}

export interface Grievance {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: Category;
  severityLevel: SeverityLevel;
  status: GrievanceStatus;
  department?: Department;
  latitude: number;
  longitude: number;
  address: string;
  ward?: string;
  district?: string;
  state: string;
  imageUrls: string[];
  documentUrls: string[];
  aiCategory?: Category;
  aiSeverity?: SeverityLevel;
  aiConfidence?: number;
  slaDeadline?: string;
  resolvedAt?: string;
  upvotes: number;
  statusHistory: StatusHistoryEntry[];
  citizenId: string;
  createdAt: string;
  updatedAt: string;
}

export interface GrievanceSubmission {
  title: string;
  description: string;
  category: Category;
  severityLevel: SeverityLevel;
  latitude: number;
  longitude: number;
  address: string;
  ward?: string;
  district?: string;
  images?: File[];
  documents?: File[];
}

export interface AIAnalysisResult {
  category: Category;
  severity: SeverityLevel;
  confidence: number;
  description: string;
  suggestedDepartment: Department;
}

export interface ImpactStats {
  resolvedLast24h: number;
  resolvedTotal: number;
  pendingTotal: number;
  avgResolutionHours: number;
}

export interface RiskCluster {
  id: string;
  latitude: number;
  longitude: number;
  radius: number;
  category: Category;
  riskScore: number;
  issueCount: number;
  label: string;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
  ward?: string;
  district?: string;
}
