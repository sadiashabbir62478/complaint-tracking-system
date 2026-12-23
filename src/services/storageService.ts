import { SEED_COMPLAINTS, SEED_NOTIFICATIONS, SEED_USERS } from '../data/seedData';
import {
  AppNotification,
  AuthSession,
  Complaint,
  ContactMessage,
  User,
} from '../types';

/**
 * Storage Service (localStorage adapter)
 *
 * NOTE: This browser localStorage adapter is designed strictly for demonstration
 * and HCI evaluation purposes. It is NOT a secure production backend.
 *
 * Future Supabase Integration Guide:
 * Replace these synchronous methods with async calls to `@supabase/supabase-js`
 * targeting the `profiles`, `complaints`, `complaint_events`, and `notifications` tables.
 */

const KEYS = {
  USERS: 'resolveit_users_v1',
  COMPLAINTS: 'resolveit_complaints_v1',
  NOTIFICATIONS: 'resolveit_notifications_v1',
  SESSION: 'resolveit_session_v1',
  CONTACT: 'resolveit_contact_messages_v1',
  TICKET_SEQ: 'resolveit_ticket_seq_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function initializeStorage(): void {
  if (!window.localStorage.getItem(KEYS.USERS)) {
    safeWrite(KEYS.USERS, SEED_USERS);
  }
  if (!window.localStorage.getItem(KEYS.COMPLAINTS)) {
    safeWrite(KEYS.COMPLAINTS, SEED_COMPLAINTS);
  }
  if (!window.localStorage.getItem(KEYS.NOTIFICATIONS)) {
    safeWrite(KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
  }
  if (!window.localStorage.getItem(KEYS.TICKET_SEQ)) {
    safeWrite(KEYS.TICKET_SEQ, 1010);
  }
}

export const storageService = {
  // Users
  getUsers(): User[] {
    initializeStorage();
    return safeRead<User[]>(KEYS.USERS, SEED_USERS);
  },

  saveUsers(users: User[]): void {
    safeWrite(KEYS.USERS, users);
  },

  // Complaints
  getComplaints(): Complaint[] {
    initializeStorage();
    return safeRead<Complaint[]>(KEYS.COMPLAINTS, SEED_COMPLAINTS);
  },

  saveComplaints(complaints: Complaint[]): void {
    safeWrite(KEYS.COMPLAINTS, complaints);
  },

  nextTicketId(): string {
    const current = safeRead<number>(KEYS.TICKET_SEQ, 1010);
    const next = current + 1;
    safeWrite(KEYS.TICKET_SEQ, next);
    return `RIT-${next}`;
  },

  // Notifications
  getNotifications(): AppNotification[] {
    initializeStorage();
    return safeRead<AppNotification[]>(KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
  },

  saveNotifications(notifications: AppNotification[]): void {
    safeWrite(KEYS.NOTIFICATIONS, notifications);
  },

  // Session (localStorage when rememberMe=true, sessionStorage otherwise)
  getSession(): AuthSession | null {
    try {
      const localRaw = window.localStorage.getItem(KEYS.SESSION);
      if (localRaw) return JSON.parse(localRaw) as AuthSession;
      const sessionRaw = window.sessionStorage.getItem(KEYS.SESSION);
      if (sessionRaw) return JSON.parse(sessionRaw) as AuthSession;
      return null;
    } catch {
      return null;
    }
  },

  saveSession(session: AuthSession): void {
    try {
      if (session.rememberMe) {
        window.localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
        window.sessionStorage.removeItem(KEYS.SESSION);
      } else {
        window.sessionStorage.setItem(KEYS.SESSION, JSON.stringify(session));
        window.localStorage.removeItem(KEYS.SESSION);
      }
    } catch {
      // Ignore storage quota errors
    }
  },

  clearSession(): void {
    window.localStorage.removeItem(KEYS.SESSION);
    window.sessionStorage.removeItem(KEYS.SESSION);
  },

  // Contact Messages
  getContactMessages(): ContactMessage[] {
    return safeRead<ContactMessage[]>(KEYS.CONTACT, []);
  },

  addContactMessage(msg: ContactMessage): void {
    const existing = safeRead<ContactMessage[]>(KEYS.CONTACT, []);
    safeWrite(KEYS.CONTACT, [msg, ...existing]);
  },

  // Reset all demo data to initial state
  resetDemoData(): void {
    safeWrite(KEYS.USERS, SEED_USERS);
    safeWrite(KEYS.COMPLAINTS, SEED_COMPLAINTS);
    safeWrite(KEYS.NOTIFICATIONS, SEED_NOTIFICATIONS);
    safeWrite(KEYS.TICKET_SEQ, 1010);
    safeWrite(KEYS.CONTACT, []);
  },
};
