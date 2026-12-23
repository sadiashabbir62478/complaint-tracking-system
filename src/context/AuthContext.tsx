import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { storageService } from '../services/storageService';
import { User, UserRole } from '../types';

interface SignupInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

interface ProfileUpdateInput {
  fullName: string;
  email: string;
  phone: string;
}

interface AuthResult {
  success: boolean;
  error?: string;
  user?: User;
}

interface AuthContextValue {
  currentUser: User | null;
  users: User[];
  isInitializing: boolean;
  login: (email: string, password: string, rememberMe: boolean, expectedRole?: UserRole) => AuthResult;
  signup: (input: SignupInput) => AuthResult;
  logout: () => void;
  updateProfile: (input: ProfileUpdateInput) => AuthResult;
  changePassword: (currentPassword: string, newPassword: string) => AuthResult;
  refreshUsers: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const refreshUsers = useCallback(() => {
    const loadedUsers = storageService.getUsers();
    setUsers(loadedUsers);
    const session = storageService.getSession();
    if (session) {
      const matched = loadedUsers.find((u) => u.id === session.userId) ?? null;
      setCurrentUser(matched);
      if (!matched) {
        storageService.clearSession();
      }
    } else {
      setCurrentUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUsers();
    setIsInitializing(false);
  }, [refreshUsers]);

  const login = useCallback(
    (email: string, password: string, rememberMe: boolean, expectedRole?: UserRole): AuthResult => {
      const normalizedEmail = email.trim().toLowerCase();
      const allUsers = storageService.getUsers();
      const found = allUsers.find((u) => u.email.toLowerCase() === normalizedEmail);

      if (!found) {
        return { success: false, error: 'No account found with that email address.' };
      }

      if (found.password !== password) {
        return { success: false, error: 'Incorrect password. Please double-check and try again.' };
      }

      if (expectedRole && found.role !== expectedRole) {
        if (expectedRole === UserRole.ADMIN) {
          return {
            success: false,
            error: 'This account does not have administrator privileges. Please use the customer login page.',
          };
        }
        return {
          success: false,
          error: 'Administrator accounts should sign in through the dedicated Admin Login page.',
        };
      }

      storageService.saveSession({
        userId: found.id,
        role: found.role,
        rememberMe,
        loggedInAt: new Date().toISOString(),
      });
      setUsers(allUsers);
      setCurrentUser(found);
      return { success: true, user: found };
    },
    []
  );

  const signup = useCallback((input: SignupInput): AuthResult => {
    const normalizedEmail = input.email.trim().toLowerCase();
    const allUsers = storageService.getUsers();

    if (allUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return {
        success: false,
        error: 'An account with this email already exists. Please sign in instead.',
      };
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      password: input.password,
      role: UserRole.USER,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...allUsers, newUser];
    storageService.saveUsers(updatedUsers);
    storageService.saveSession({
      userId: newUser.id,
      role: newUser.role,
      rememberMe: true,
      loggedInAt: new Date().toISOString(),
    });

    setUsers(updatedUsers);
    setCurrentUser(newUser);
    return { success: true, user: newUser };
  }, []);

  const logout = useCallback(() => {
    storageService.clearSession();
    setCurrentUser(null);
  }, []);

  const updateProfile = useCallback(
    (input: ProfileUpdateInput): AuthResult => {
      if (!currentUser) return { success: false, error: 'You must be signed in to update your profile.' };
      const normalizedEmail = input.email.trim().toLowerCase();
      const allUsers = storageService.getUsers();

      const emailTaken = allUsers.some(
        (u) => u.id !== currentUser.id && u.email.toLowerCase() === normalizedEmail
      );
      if (emailTaken) {
        return { success: false, error: 'Another account is already using that email address.' };
      }

      const updatedUser: User = {
        ...currentUser,
        fullName: input.fullName.trim(),
        email: normalizedEmail,
        phone: input.phone.trim(),
      };

      const updatedUsers = allUsers.map((u) => (u.id === currentUser.id ? updatedUser : u));
      storageService.saveUsers(updatedUsers);
      setUsers(updatedUsers);
      setCurrentUser(updatedUser);
      return { success: true, user: updatedUser };
    },
    [currentUser]
  );

  const changePassword = useCallback(
    (currentPassword: string, newPassword: string): AuthResult => {
      if (!currentUser) return { success: false, error: 'You must be signed in to change your password.' };
      if (currentUser.password !== currentPassword) {
        return { success: false, error: 'Your current password is incorrect.' };
      }
      if (currentPassword === newPassword) {
        return { success: false, error: 'Please choose a new password different from your current one.' };
      }

      const updatedUser: User = { ...currentUser, password: newPassword };
      const allUsers = storageService.getUsers();
      const updatedUsers = allUsers.map((u) => (u.id === currentUser.id ? updatedUser : u));
      storageService.saveUsers(updatedUsers);
      setUsers(updatedUsers);
      setCurrentUser(updatedUser);
      return { success: true, user: updatedUser };
    },
    [currentUser]
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        isInitializing,
        login,
        signup,
        logout,
        updateProfile,
        changePassword,
        refreshUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
