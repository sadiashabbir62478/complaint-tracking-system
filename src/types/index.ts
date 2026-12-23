/**
 * ResolveIt Core Domain Types
 * Structured to map cleanly to Supabase PostgreSQL tables when migrating
 * from the browser localStorage demonstration adapter.
 */

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

export enum ComplaintCategory {
  TECHNICAL = 'Technical Issue',
  BILLING = 'Billing',
  SERVICE = 'Service',
  ACCOUNT = 'Account Issue',
  OTHER = 'Other',
}

export enum ComplaintPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export enum ComplaintStatus {
  PENDING = 'Pending',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  /**
   * Stored in plain text ONLY for this client-side localStorage university demo.
   * Never store plain-text passwords in production; use Supabase Auth / bcrypt on server.
   */
  password: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
  department?: string;
}

export interface ComplaintAttachment {
  name: string;
  size: number;
  type: string;
  /** Optional base64 data URL for small image previews inside localStorage */
  dataUrl?: string;
}

export interface StatusTimelineEvent {
  id: string;
  status: ComplaintStatus;
  title: string;
  note: string;
  updatedBy: string;
  updatedByRole: UserRole;
  timestamp: string;
}

export interface Complaint {
  id: string;
  /** Unique human-friendly tracking ID, e.g., RIT-1001 */
  ticketId: string;
  userId: string;
  userName: string;
  userEmail: string;
  title: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  description: string;
  attachment?: ComplaintAttachment;
  status: ComplaintStatus;
  adminResponse?: string;
  respondedBy?: string;
  respondedAt?: string;
  timeline: StatusTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  complaintId: string;
  ticketId: string;
  title: string;
  message: string;
  type: 'status_change' | 'admin_response' | 'submission';
  read: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  role: UserRole;
  rememberMe: boolean;
  loggedInAt: string;
}
