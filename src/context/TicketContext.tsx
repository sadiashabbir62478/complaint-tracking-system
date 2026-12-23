import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { storageService } from '../services/storageService';
import {
  AppNotification,
  Complaint,
  ComplaintAttachment,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  User,
  UserRole,
} from '../types';

export interface CreateComplaintInput {
  title: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  description: string;
  attachment?: ComplaintAttachment;
}

export interface AdminUpdateComplaintInput {
  complaintId: string;
  status: ComplaintStatus;
  adminResponse: string;
  note?: string;
}

interface TicketContextValue {
  complaints: Complaint[];
  notifications: AppNotification[];
  createComplaint: (input: CreateComplaintInput, user: User) => Complaint;
  updateComplaintByAdmin: (input: AdminUpdateComplaintInput, admin: User) => Complaint | null;
  getComplaintById: (id: string) => Complaint | undefined;
  getComplaintByTicketId: (ticketId: string) => Complaint | undefined;
  getUserComplaints: (userId: string) => Complaint[];
  getUserNotifications: (userId: string) => AppNotification[];
  getUnreadCount: (userId: string) => number;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  resetAllDemoData: () => void;
}

const TicketContext = createContext<TicketContextValue | undefined>(undefined);

export function TicketProvider({ children }: { children: React.ReactNode }) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    setComplaints(storageService.getComplaints());
    setNotifications(storageService.getNotifications());
  }, []);

  const createComplaint = useCallback((input: CreateComplaintInput, user: User): Complaint => {
    const now = new Date().toISOString();
    const ticketId = storageService.nextTicketId();
    const id = `cmp-${Date.now()}`;

    const newComplaint: Complaint = {
      id,
      ticketId,
      userId: user.id,
      userName: user.fullName,
      userEmail: user.email,
      title: input.title.trim(),
      category: input.category,
      priority: input.priority,
      description: input.description.trim(),
      attachment: input.attachment,
      status: ComplaintStatus.PENDING,
      timeline: [
        {
          id: `evt-${Date.now()}`,
          status: ComplaintStatus.PENDING,
          title: 'Complaint submitted',
          note: `Ticket ${ticketId} created under ${input.category} (${input.priority} priority) and queued for review.`,
          updatedBy: user.fullName,
          updatedByRole: UserRole.USER,
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    const nextComplaints = [newComplaint, ...storageService.getComplaints()];
    storageService.saveComplaints(nextComplaints);
    setComplaints(nextComplaints);

    const newNotification: AppNotification = {
      id: `ntf-${Date.now()}`,
      userId: user.id,
      complaintId: id,
      ticketId,
      title: `Complaint ${ticketId} submitted`,
      message: `We received "${newComplaint.title}". You will be notified as soon as a support specialist reviews it.`,
      type: 'submission',
      read: false,
      createdAt: now,
    };

    const nextNotifications = [newNotification, ...storageService.getNotifications()];
    storageService.saveNotifications(nextNotifications);
    setNotifications(nextNotifications);

    return newComplaint;
  }, []);

  const updateComplaintByAdmin = useCallback(
    (input: AdminUpdateComplaintInput, admin: User): Complaint | null => {
      const currentList = storageService.getComplaints();
      const target = currentList.find((c) => c.id === input.complaintId);
      if (!target) return null;

      const now = new Date().toISOString();
      const statusChanged = target.status !== input.status;
      const trimmedResponse = input.adminResponse.trim();
      const responseChanged = trimmedResponse !== (target.adminResponse ?? '').trim();

      if (!statusChanged && !responseChanged && !input.note?.trim()) {
        return target;
      }

      const eventTitle = statusChanged
        ? `Status updated to ${input.status}`
        : 'Support response added';

      const eventNote =
        input.note?.trim() ||
        (responseChanged && trimmedResponse
          ? trimmedResponse
          : `Ticket status changed from ${target.status} to ${input.status}.`);

      const updatedComplaint: Complaint = {
        ...target,
        status: input.status,
        adminResponse: trimmedResponse || target.adminResponse,
        respondedBy: trimmedResponse ? admin.fullName : target.respondedBy,
        respondedAt: trimmedResponse ? now : target.respondedAt,
        updatedAt: now,
        timeline: [
          ...target.timeline,
          {
            id: `evt-${Date.now()}`,
            status: input.status,
            title: eventTitle,
            note: eventNote,
            updatedBy: admin.fullName,
            updatedByRole: UserRole.ADMIN,
            timestamp: now,
          },
        ],
      };

      const nextComplaints = currentList.map((c) =>
        c.id === target.id ? updatedComplaint : c
      );
      storageService.saveComplaints(nextComplaints);
      setComplaints(nextComplaints);

      // Generate notification for the complaint owner
      const newNotification: AppNotification = {
        id: `ntf-${Date.now()}`,
        userId: target.userId,
        complaintId: target.id,
        ticketId: target.ticketId,
        title: statusChanged
          ? `Ticket ${target.ticketId} marked ${input.status}`
          : `Admin responded to ${target.ticketId}`,
        message: trimmedResponse
          ? `${admin.fullName}: ${trimmedResponse.slice(0, 140)}${trimmedResponse.length > 140 ? '…' : ''}`
          : `Your complaint "${target.title}" is now ${input.status}.`,
        type: statusChanged ? 'status_change' : 'admin_response',
        read: false,
        createdAt: now,
      };

      const nextNotifications = [newNotification, ...storageService.getNotifications()];
      storageService.saveNotifications(nextNotifications);
      setNotifications(nextNotifications);

      return updatedComplaint;
    },
    []
  );

  const getComplaintById = useCallback(
    (id: string) => complaints.find((c) => c.id === id),
    [complaints]
  );

  const getComplaintByTicketId = useCallback(
    (ticketId: string) => {
      const normalized = ticketId.trim().toUpperCase();
      return complaints.find((c) => c.ticketId.toUpperCase() === normalized);
    },
    [complaints]
  );

  const getUserComplaints = useCallback(
    (userId: string) =>
      complaints
        .filter((c) => c.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [complaints]
  );

  const getUserNotifications = useCallback(
    (userId: string) =>
      notifications
        .filter((n) => n.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [notifications]
  );

  const getUnreadCount = useCallback(
    (userId: string) => notifications.filter((n) => n.userId === userId && !n.read).length,
    [notifications]
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    const next = storageService.getNotifications().map((n) =>
      n.id === notificationId ? { ...n, read: true } : n
    );
    storageService.saveNotifications(next);
    setNotifications(next);
  }, []);

  const markAllNotificationsRead = useCallback((userId: string) => {
    const next = storageService.getNotifications().map((n) =>
      n.userId === userId ? { ...n, read: true } : n
    );
    storageService.saveNotifications(next);
    setNotifications(next);
  }, []);

  const resetAllDemoData = useCallback(() => {
    storageService.resetDemoData();
    setComplaints(storageService.getComplaints());
    setNotifications(storageService.getNotifications());
  }, []);

  return (
    <TicketContext.Provider
      value={{
        complaints,
        notifications,
        createComplaint,
        updateComplaintByAdmin,
        getComplaintById,
        getComplaintByTicketId,
        getUserComplaints,
        getUserNotifications,
        getUnreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        resetAllDemoData,
      }}
    >
      {children}
    </TicketContext.Provider>
  );
}

export function useTickets() {
  const ctx = useContext(TicketContext);
  if (!ctx) throw new Error('useTickets must be used within TicketProvider');
  return ctx;
}
