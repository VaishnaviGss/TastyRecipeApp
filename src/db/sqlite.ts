import * as SQLite from "expo-sqlite";
import { Platform } from "react-native";

// Single DB instance; use async APIs (execAsync/runAsync). Do not use transaction.
let db: any = null;
let tablesInitialized = false;

export const getDbOrNull = () => {
  if (Platform.OS === "web") return null;
  try {
    if (!db) {
      // Prefer async/sync open that supports execAsync/runAsync in Expo SDK >= 51
      db = SQLite.openDatabaseSync
        ? SQLite.openDatabaseSync("recipes.db")
        : (SQLite as any).openDatabaseAsync?.("recipes.db");
    }
    return db as any;
  } catch (e) {
    console.error("SQLite openDatabase failed:", e);
    return null;
  }
};

// Simple helpers built on execAsync/runAsync when available
export const selectAll = async (
  sql: string,
  args: any[] = []
): Promise<any[]> => {
  const database = getDbOrNull();
  if (!database) return [];
  await ensureTables();
  try {
    if ((database as any).getAllAsync) {
      // SDK 51+ helper that returns rows directly
      const rows = await (database as any).getAllAsync(sql, args);
      return rows || [];
    } else if ((database as any).execAsync) {
      const res = await (database as any).execAsync(sql, args);
      const first = Array.isArray(res) ? res[0] : res;
      const rows = first?.rows || first?.[0]?.rows || [];
      return rows;
    }
    return [];
  } catch (e) {
    console.error("SQLite selectAll error:", e);
    return [];
  }
};

export const run = async (sql: string, args: any[] = []): Promise<void> => {
  const database = getDbOrNull();
  if (!database) return;
  try {
    if ((database as any).runAsync) {
      await (database as any).runAsync(sql, args);
    } else if ((database as any).execAsync) {
      await (database as any).execAsync(sql, args);
    }
  } catch (e) {
    console.error("SQLite run error:", e);
  }
};
export const initDb = () => {
  interface Recipe {
    id: string;
    title: string;
    category: string;
    area: string;
    instructions: string;
    thumbnail: string;
    isUserCreated?: number;
  }

  interface Favorite {
    id: string;
    createdAt: number;
  }

  interface Transaction {
    executeSql: (
      sqlStatement: string,
      args?: any[],
      callback?: (tx: Transaction, resultSet: any) => void,
      errorCallback?: (tx: Transaction, error: any) => void
    ) => void;
  }

  interface Database {
    transaction: (callback: (tx: Transaction) => void) => void;
  }

  const database = getDbOrNull();
  if (!database) {
    console.error("SQLite init error: database unavailable");
    return;
  }
  // Initialize tables explicitly; do not rely on run() to ensureTables to avoid recursion
  run(`CREATE TABLE IF NOT EXISTS recipes (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT,
        category TEXT,
        area TEXT,
        instructions TEXT,
        thumbnail TEXT,
        isUserCreated INTEGER DEFAULT 0
      );`);
  run(`CREATE TABLE IF NOT EXISTS favorites (
        id TEXT PRIMARY KEY NOT NULL,
        createdAt INTEGER
      );`);
  run(`CREATE TABLE IF NOT EXISTS shopping_list (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        recipeId TEXT,
        title TEXT,
        qty TEXT,
        createdAt INTEGER
      );`);
  tablesInitialized = true;
};

export const ensureTables = async () => {
  if (tablesInitialized) return;
  await run(`CREATE TABLE IF NOT EXISTS recipes (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT,
    category TEXT,
    area TEXT,
    instructions TEXT,
    thumbnail TEXT,
    sourceUrl TEXT,
    youtubeUrl TEXT,
    ingredients TEXT,
    isUserCreated INTEGER DEFAULT 0
  );`);
  await run(`CREATE TABLE IF NOT EXISTS favorites (
    id TEXT PRIMARY KEY NOT NULL,
    createdAt INTEGER
  );`);
  await run(`CREATE TABLE IF NOT EXISTS shopping_list (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipeId TEXT,
    title TEXT,
    qty TEXT,
    createdAt INTEGER
  );`);
  await run(`CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT,
    avatarUri TEXT,
    email TEXT,
    bio TEXT
  );`);
  // Migration: add missing columns if upgrading from older schema.
  // IMPORTANT: Avoid calling selectAll/run patterns that re-enter ensureTables.
  try {
    const database = getDbOrNull();
    if (database) {
      let rows: any[] = [];
      if ((database as any).getAllAsync) {
        rows = await (database as any).getAllAsync(
          `PRAGMA table_info(recipes)`
        );
      } else if ((database as any).execAsync) {
        const res = await (database as any).execAsync(
          `PRAGMA table_info(recipes)`,
          []
        );
        const first = Array.isArray(res) ? res[0] : res;
        rows = first?.rows || first?.[0]?.rows || [];
      }
      const names = new Set((rows || []).map((c: any) => c.name));
      if (!names.has("sourceUrl")) {
        if ((database as any).runAsync) {
          await (database as any).runAsync(
            `ALTER TABLE recipes ADD COLUMN sourceUrl TEXT`
          );
        } else if ((database as any).execAsync) {
          await (database as any).execAsync(
            `ALTER TABLE recipes ADD COLUMN sourceUrl TEXT`,
            []
          );
        }
      }
      if (!names.has("ingredients")) {
        if ((database as any).runAsync) {
          await (database as any).runAsync(
            `ALTER TABLE recipes ADD COLUMN ingredients TEXT`
          );
        } else if ((database as any).execAsync) {
          await (database as any).execAsync(
            `ALTER TABLE recipes ADD COLUMN ingredients TEXT`,
            []
          );
        }
      }
      if (!names.has("youtubeUrl")) {
        if ((database as any).runAsync) {
          await (database as any).runAsync(
            `ALTER TABLE recipes ADD COLUMN youtubeUrl TEXT`
          );
        } else if ((database as any).execAsync) {
          await (database as any).execAsync(
            `ALTER TABLE recipes ADD COLUMN youtubeUrl TEXT`,
            []
          );
        }
      }
      // Profile table migration for email, bio
      let profileCols: any[] = [];
      if ((database as any).getAllAsync) {
        profileCols = await (database as any).getAllAsync(
          `PRAGMA table_info(profile)`
        );
      } else if ((database as any).execAsync) {
        const pres = await (database as any).execAsync(
          `PRAGMA table_info(profile)`,
          []
        );
        const pf = Array.isArray(pres) ? pres[0] : pres;
        profileCols = pf?.rows || pf?.[0]?.rows || [];
      }
      const pNames = new Set((profileCols || []).map((c: any) => c.name));
      if (!pNames.has("email")) {
        if ((database as any).runAsync) {
          await (database as any).runAsync(
            `ALTER TABLE profile ADD COLUMN email TEXT`
          );
        } else if ((database as any).execAsync) {
          await (database as any).execAsync(
            `ALTER TABLE profile ADD COLUMN email TEXT`,
            []
          );
        }
      }
      if (!pNames.has("bio")) {
        if ((database as any).runAsync) {
          await (database as any).runAsync(
            `ALTER TABLE profile ADD COLUMN bio TEXT`
          );
        } else if ((database as any).execAsync) {
          await (database as any).execAsync(
            `ALTER TABLE profile ADD COLUMN bio TEXT`,
            []
          );
        }
      }
    }
  } catch (e) {
    console.warn("SQLite migration check failed:", e);
  }
  tablesInitialized = true;
};

export const getProfile = async (): Promise<{
  name: string | null;
  avatarUri: string | null;
  email: string | null;
  bio: string | null;
} | null> => {
  const database = getDbOrNull();
  if (!database) return null;
  await ensureTables();
  const rows = await selectAll(
    `SELECT name, avatarUri, email, bio FROM profile WHERE id = 1 LIMIT 1`
  );
  if (rows && rows.length > 0)
    return {
      name: rows[0].name || null,
      avatarUri: rows[0].avatarUri || null,
      email: rows[0].email || null,
      bio: rows[0].bio || null,
    };
  return { name: null, avatarUri: null, email: null, bio: null };
};

export const setProfile = async (p: {
  name?: string | null;
  avatarUri?: string | null;
  email?: string | null;
  bio?: string | null;
}) => {
  const database = getDbOrNull();
  if (!database) return;
  await ensureTables();
  await run(
    `INSERT INTO profile (id, name, avatarUri, email, bio) VALUES (1, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, avatarUri = excluded.avatarUri, email = excluded.email, bio = excluded.bio`,
    [p.name ?? null, p.avatarUri ?? null, p.email ?? null, p.bio ?? null]
  );
};

export const upsertRecipe = async (r: {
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
}) => {
  const database = getDbOrNull();
  if (!database) return;
  await ensureTables();
  await run(
    `INSERT OR REPLACE INTO recipes (id, title, category, area, instructions, thumbnail, sourceUrl, youtubeUrl, ingredients, isUserCreated)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, 0))`,
    [
      r.id,
      r.title,
      r.category || null,
      r.area || null,
      r.instructions || null,
      r.thumbnail || null,
      r.sourceUrl ?? null,
      r.youtubeUrl ?? null,
      r.ingredients ?? null,
      r.isUserCreated ?? 0,
    ]
  );
};

export const isFavorite = async (id: string): Promise<boolean> => {
  const database = getDbOrNull();
  if (!database) return false;
  await ensureTables();
  const rows = await selectAll(
    `SELECT id FROM favorites WHERE id = ? LIMIT 1`,
    [id]
  );
  return rows.length > 0;
};

export const addFavorite = async (id: string) => {
  const database = getDbOrNull();
  if (!database) return;
  await ensureTables();
  await run(`INSERT OR REPLACE INTO favorites (id, createdAt) VALUES (?, ?)`, [
    id,
    Date.now(),
  ]);
};

export const removeFavorite = async (id: string) => {
  const database = getDbOrNull();
  if (!database) return;
  await ensureTables();
  await run(`DELETE FROM favorites WHERE id = ?`, [id]);
};

export const deleteRecipe = async (id: string) => {
  const database = getDbOrNull();
  if (!database) return;
  await ensureTables();
  await run(`DELETE FROM recipes WHERE id = ?`, [id]);
  await run(`DELETE FROM favorites WHERE id = ?`, [id]);
};
