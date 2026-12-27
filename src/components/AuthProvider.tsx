'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut as fbSignOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGooglePopup,
} from '@/lib/firebase-client';
import type { ProjectDTO, UnitDTO } from '@/lib/types';

export interface SavedUnitRecord {
  id: string;
  ownerId: string;
  projectId: string;
  projectSlug: string;
  projectName: string;
  unitId: string;
  unitCode: string;
  unitLabel: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  authMessage: string | null;
  standaloneUrl: string | null;
  savedUnits: SavedUnitRecord[];
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
  ensureAuthHeaders: () => Promise<Record<string, string> | null>;
  getOptionalAuthHeaders: () => Promise<Record<string, string>>;
  toggleSaveUnit: (project: ProjectDTO, unit: UnitDTO, note?: string) => Promise<boolean>;
  isUnitSaved: (unitId: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [standaloneUrl, setStandaloneUrl] = useState<string | null>(null);
  const [savedUnits, setSavedUnits] = useState<SavedUnitRecord[]>([]);

  useEffect(() => {
    let unsubSaved: Unsubscribe | null = null;

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
      if (nextUser) {
        setAuthMessage(null);
        setStandaloneUrl(null);
      }

      unsubSaved?.();
      unsubSaved = null;

      if (!nextUser) {
        setSavedUnits([]);
        return;
      }

      // Scoped owner-only listener aligned with firestore.rules
      const q = query(
        collection(db, 'savedUnits'),
        where('ownerId', '==', nextUser.uid),
      );
      unsubSaved = onSnapshot(
        q,
        (snap) => {
          const rows: SavedUnitRecord[] = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SavedUnitRecord, 'id'>),
          }));
          rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
          setSavedUnits(rows);
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'savedUnits');
          } catch {
            // Surface cleanly without crashing the UI tree
          }
        },
      );
    });

    return () => {
      unsubSaved?.();
      unsubAuth();
    };
  }, []);

  const signIn = useCallback(async () => {
    setAuthMessage(null);
    setStandaloneUrl(null);
    const res = await signInWithGooglePopup();
    if (res.user) {
      return res.user;
    }
    if (res.error) setAuthMessage(res.error);
    if (res.needsExternalBrowser && res.standaloneUrl) {
      setStandaloneUrl(res.standaloneUrl);
    }
    return null;
  }, []);

  const signOut = useCallback(async () => {
    await fbSignOut(auth);
    setSavedUnits([]);
  }, []);

  const ensureAuthHeaders = useCallback(async (): Promise<Record<string, string> | null> => {
    let activeUser = auth.currentUser;
    if (!activeUser) {
      activeUser = await signIn();
    }
    if (!activeUser) return null;
    const token = await activeUser.getIdToken();
    return { Authorization: `Bearer ${token}` };
  }, [signIn]);

  const getOptionalAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const activeUser = auth.currentUser;
    if (!activeUser) return {};
    const token = await activeUser.getIdToken();
    return { Authorization: `Bearer ${token}` };
  }, []);

  const isUnitSaved = useCallback(
    (unitId: string) => savedUnits.some((s) => s.unitId === unitId),
    [savedUnits],
  );

  const toggleSaveUnit = useCallback(
    async (project: ProjectDTO, unit: UnitDTO, note = ''): Promise<boolean> => {
      let activeUser = auth.currentUser;
      if (!activeUser) {
        activeUser = await signIn();
      }
      if (!activeUser) return false;

      const docId = `${activeUser.uid}_${unit.id}`;
      const ref = doc(db, 'savedUnits', docId);
      const existing = savedUnits.find((s) => s.unitId === unit.id);

      if (existing) {
        try {
          await deleteDoc(ref);
          return false;
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `savedUnits/${docId}`);
        }
      }

      const nowIso = new Date().toISOString();
      try {
        await setDoc(ref, {
          ownerId: activeUser.uid,
          projectId: project.id,
          projectSlug: project.slug,
          projectName: project.name.slice(0, 140),
          unitId: unit.id,
          unitCode: unit.code.slice(0, 32),
          unitLabel: unit.label.slice(0, 160),
          note: note.slice(0, 500),
          createdAt: nowIso,
          updatedAt: nowIso,
        });
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `savedUnits/${docId}`);
      }
    },
    [savedUnits, signIn],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authMessage,
        standaloneUrl,
        savedUnits,
        signIn,
        signOut,
        ensureAuthHeaders,
        getOptionalAuthHeaders,
        toggleSaveUnit,
        isUnitSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
