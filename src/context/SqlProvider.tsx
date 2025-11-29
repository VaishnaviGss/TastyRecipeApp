import React, { createContext, useContext, useEffect, useMemo } from "react";
import {
  addFavorite,
  ensureTables,
  getProfile,
  isFavorite,
  removeFavorite,
  run,
  selectAll,
  setProfile,
  upsertRecipe,
} from "../db/sqlite";

type SqlContextValue = {
  ready: boolean;
  run: (sql: string, args?: any[]) => Promise<void>;
  selectAll: (sql: string, args?: any[]) => Promise<any[]>;
  // convenience helpers
  ensureTables: () => Promise<void>;
  addFavorite: (id: string) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => Promise<boolean>;
  upsertRecipe: (r: {
    id: string;
    title: string;
    category?: string;
    area?: string;
    instructions?: string;
    thumbnail?: string;
    sourceUrl?: string | null;
    youtubeUrl?: string | null;
    ingredients?: string | null;
    isUserCreated?: number;
  }) => Promise<void>;
  deleteRecipe: (id: string) => Promise<void>;
  getProfile: () => Promise<{
    name: string | null;
    avatarUri: string | null;
    email: string | null;
    bio: string | null;
  } | null>;
  setProfile: (p: {
    name?: string | null;
    avatarUri?: string | null;
    email?: string | null;
    bio?: string | null;
  }) => Promise<void>;
};

const SqlContext = createContext<SqlContextValue | null>(null);

export const SqlProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const value = useMemo<SqlContextValue>(
    () => ({
      ready: true,
      run,
      selectAll,
      ensureTables,
      addFavorite: async (id: string) => addFavorite(id),
      removeFavorite: async (id: string) => removeFavorite(id),
      isFavorite: async (id: string) => isFavorite(id),
      upsertRecipe: async (r) => upsertRecipe(r),
      deleteRecipe: async (id: string) => {
        const { deleteRecipe } = await import("../db/sqlite");
        return deleteRecipe(id);
      },
      getProfile: async () => getProfile(),
      setProfile: async (p) => setProfile(p),
    }),
    []
  );

  useEffect(() => {
    // Initialize tables on provider mount so downstream queries work
    ensureTables().catch(() => {});
  }, []);

  return <SqlContext.Provider value={value}>{children}</SqlContext.Provider>;
};

export const useSql = () => {
  const ctx = useContext(SqlContext);
  if (!ctx) throw new Error("useSql must be used within SqlProvider");
  return ctx;
};
