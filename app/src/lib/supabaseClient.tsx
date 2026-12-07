import {
  CONTENT_VERSION,
  createSeedTables,
  instagramImages,
  LocalTables,
} from "../data/content";

/**
 * In-memory stand-in for the old Supabase client.
 * Reads start from `src/data/content.ts`. Admin edits are kept in this browser
 * so the existing admin screens still save, without calling Supabase.
 */

const DB_KEY = `nac-local-db-v${CONTENT_VERSION}`;
const SESSION_KEY = "nac-local-session";

type Row = Record<string, any>;

interface QueryResult {
  data: any;
  error: { message: string; code?: string; details?: string; hint?: string } | null;
}

interface LocalUser {
  id: string;
  email: string;
}

interface LocalSession {
  user: LocalUser;
}

type AuthListener = (event: string, session: LocalSession | null) => void;

const authListeners = new Set<AuthListener>();

function canUseStorage() {
  return typeof window !== "undefined" && !!window.localStorage;
}

function loadTables(): LocalTables {
  const seed = createSeedTables();
  if (!canUseStorage()) return seed;

  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<LocalTables>;
    return {
      tags: parsed.tags ?? seed.tags,
      tours: parsed.tours ?? seed.tours,
      activities: parsed.activities ?? seed.activities,
      tour_tags: parsed.tour_tags ?? seed.tour_tags,
      activity_tags: parsed.activity_tags ?? seed.activity_tags,
      team: parsed.team ?? seed.team,
      faq: parsed.faq ?? seed.faq,
      values: parsed.values ?? seed.values,
    };
  } catch {
    return seed;
  }
}

const tables = loadTables();

function persistTables() {
  if (!canUseStorage()) return;
  window.localStorage.setItem(DB_KEY, JSON.stringify(tables));
}

function loadSession(): LocalSession | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as LocalSession) : null;
  } catch {
    return null;
  }
}

let session: LocalSession | null = loadSession();

function setSession(next: LocalSession | null, event: string) {
  session = next;
  if (canUseStorage()) {
    if (next) {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  }
  authListeners.forEach((listener) => listener(event, session));
}

function matches(row: Row, filters: { column: string; value: unknown }[]) {
  return filters.every(
    (filter) => String(row[filter.column]) === String(filter.value)
  );
}

function attachRelations(row: Row, selectSpec: string, tableName: string) {
  const next = { ...row };
  if (tableName === "tours" && selectSpec.includes("tour_tags")) {
    next.tour_tags = tables.tour_tags
      .filter((join) => join.tour_id === row.id)
      .map((join) => ({
        tags: tables.tags.find((tag) => tag.id === join.tag_id) || null,
      }));
  }
  if (tableName === "activities" && selectSpec.includes("activity_tags")) {
    next.activity_tags = tables.activity_tags
      .filter((join) => join.activity_id === row.id)
      .map((join) => ({
        tags: tables.tags.find((tag) => tag.id === join.tag_id) || null,
      }));
  }
  return next;
}

class LocalQuery implements PromiseLike<QueryResult> {
  private operation: "select" | "insert" | "update" | "delete" = "select";
  private payload: Row | Row[] | null = null;
  private filters: { column: string; value: unknown }[] = [];
  private orderBy: { column: string; ascending: boolean } | null = null;
  private asSingle = false;
  private returnRows = false;
  private selectSpec = "*";

  constructor(private tableName: keyof LocalTables) {}

  select(spec = "*", _options?: Record<string, unknown>) {
    if (this.operation === "select") {
      this.selectSpec = spec;
    }
    this.returnRows = true;
    return this;
  }

  insert(rows: Row | Row[]) {
    this.operation = "insert";
    this.payload = rows;
    return this;
  }

  update(values: Row) {
    this.operation = "update";
    this.payload = values;
    return this;
  }

  delete() {
    this.operation = "delete";
    return this;
  }

  eq(column: string, value: unknown) {
    this.filters.push({ column, value });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderBy = {
      column,
      ascending: options?.ascending !== false,
    };
    return this;
  }

  single() {
    this.asSingle = true;
    return this;
  }

  private execute(): QueryResult {
    const current = tables[this.tableName] as Row[] | undefined;
    if (!current) {
      return {
        data: null,
        error: { message: `Unknown table ${this.tableName}` },
      };
    }

    if (this.operation === "insert") {
      const incoming = Array.isArray(this.payload)
        ? this.payload
        : [this.payload || {}];
      const created = incoming.map((row) => ({
        id: row.id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        created_at: row.created_at || new Date().toISOString(),
        ...row,
      }));
      current.push(...created);
      persistTables();
      return { data: this.returnRows ? created : null, error: null };
    }

    if (this.operation === "update") {
      const updated: Row[] = [];
      (tables as unknown as Record<string, Row[]>)[this.tableName] = current.map((row) => {
        if (!matches(row, this.filters)) return row;
        const next = { ...row, ...(this.payload as Row) };
        updated.push(next);
        return next;
      });
      persistTables();
      return { data: this.returnRows ? updated : null, error: null };
    }

    if (this.operation === "delete") {
      const removed: Row[] = [];
      (tables as unknown as Record<string, Row[]>)[this.tableName] = current.filter((row) => {
        if (!matches(row, this.filters)) return true;
        removed.push(row);
        return false;
      });
      persistTables();
      return { data: this.returnRows ? removed : null, error: null };
    }

    let rows = current.filter((row) => matches(row, this.filters));
    if (this.orderBy) {
      const { column, ascending } = this.orderBy;
      rows = [...rows].sort((a, b) => {
        const compare = String(a[column] ?? "").localeCompare(
          String(b[column] ?? "")
        );
        return ascending ? compare : -compare;
      });
    }

    const shaped = rows.map((row) =>
      attachRelations(row, this.selectSpec, this.tableName)
    );

    if (this.asSingle) {
      if (!shaped[0]) {
        return {
          data: null,
          error: { message: "Row not found", code: "PGRST116" },
        };
      }
      return { data: shaped[0], error: null };
    }

    return { data: shaped, error: null };
  }

  then<TResult1 = QueryResult, TResult2 = never>(
    onfulfilled?:
      | ((value: QueryResult) => TResult1 | PromiseLike<TResult1>)
      | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return Promise.resolve(this.execute()).then(onfulfilled, onrejected);
  }
}

const uploadedFiles = new Map<string, { name: string; url: string; created_at: string }[]>();

uploadedFiles.set(
  "instagram_gallery",
  instagramImages.map((image) => ({ ...image }))
);

function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function storageBucket(bucket: string) {
  const files = uploadedFiles.get(bucket) ?? [];
  if (!uploadedFiles.has(bucket)) {
    uploadedFiles.set(bucket, files);
  }

  return {
    async upload(path: string, file: Blob, _options?: Record<string, unknown>) {
      try {
        const url = await fileToDataUrl(file);
        const next = {
          name: path,
          url,
          created_at: new Date().toISOString(),
        };
        const existing = uploadedFiles.get(bucket) ?? [];
        uploadedFiles.set(bucket, [
          next,
          ...existing.filter((item) => item.name !== path),
        ]);
        return { data: { path }, error: null };
      } catch (error) {
        return {
          data: null,
          error: { message: error instanceof Error ? error.message : "Upload failed" },
        };
      }
    },
    getPublicUrl(path: string) {
      const match = (uploadedFiles.get(bucket) ?? []).find(
        (item) => item.name === path
      );
      return { data: { publicUrl: match?.url || "" } };
    },
    async list(_path?: string, _options?: Record<string, unknown>) {
      const listed = (uploadedFiles.get(bucket) ?? []).map((item) => ({
        name: item.name,
        created_at: item.created_at,
      }));
      return { data: listed, error: null };
    },
  };
}

export const supabase = {
  from(table: keyof LocalTables) {
    return new LocalQuery(table);
  },
  storage: {
    from: storageBucket,
  },
  auth: {
    async getSession() {
      return { data: { session }, error: null };
    },
    onAuthStateChange(callback: AuthListener) {
      authListeners.add(callback);
      return {
        data: {
          subscription: {
            unsubscribe() {
              authListeners.delete(callback);
            },
          },
        },
      };
    },
    async signInWithPassword({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) {
      if (!email.trim() || !password.trim()) {
        return {
          data: { user: null, session: null },
          error: { message: "Email i lozinka su obavezni." },
        };
      }
      const next = {
        user: { id: "local-admin", email: email.trim() },
      };
      setSession(next, "SIGNED_IN");
      return { data: { user: next.user, session: next }, error: null };
    },
    async signOut() {
      setSession(null, "SIGNED_OUT");
      return { error: null };
    },
  },
};
