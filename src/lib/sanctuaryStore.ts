import { apiFetch, getApiBaseUrl } from './api.ts';
import { restDbClient } from './restDbClient.ts';

export const db = { engine: 'sanctuary-sql' as const };
export const storage = null;

export interface SqlDocRef {
  __kind: 'doc';
  path: string;
  id: string;
  parentPath: string;
}

export interface SqlCollectionRef {
  __kind: 'collection';
  path: string;
  id: string;
}

export type WhereConstraint =
  | { kind: 'where'; field: string; op: string; value: any }
  | { kind: 'or'; filters: WhereConstraint[] };

export type QueryConstraint =
  | WhereConstraint
  | { kind: 'orderBy'; field: string; dir: 'asc' | 'desc' }
  | { kind: 'limit'; count: number };

export interface SqlQueryRef {
  __kind: 'query';
  path: string;
  where: WhereConstraint[];
  orderBy: Array<{ field: string; dir: 'asc' | 'desc' }>;
  limit?: number;
}

export class Timestamp {
  seconds: number;
  nanoseconds: number;
  constructor(seconds: number, nanoseconds = 0) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }
  toDate() {
    return new Date(this.seconds * 1000);
  }
  toMillis() {
    return this.seconds * 1000;
  }
  static now() {
    return new Timestamp(Math.floor(Date.now() / 1000), 0);
  }
  static fromDate(d: Date) {
    return new Timestamp(Math.floor(d.getTime() / 1000), 0);
  }
}

export interface DocSnapshot<T = any> {
  id: string;
  exists: () => boolean;
  data: () => T | undefined;
  ref: SqlDocRef;
}

export interface DocChange<T = any> {
  type: 'added' | 'modified' | 'removed';
  doc: DocSnapshot<T>;
  oldIndex: number;
  newIndex: number;
}

export interface QuerySnapshot<T = any> {
  docs: Array<DocSnapshot<T>>;
  empty: boolean;
  size: number;
  forEach: (cb: (docSnap: DocSnapshot<T>) => void) => void;
  docChanges: () => Array<DocChange<T>>;
}

const LOCAL_CACHE_PREFIX = 'sanctuary_sql_col_';
const changeBus = typeof EventTarget !== 'undefined' ? new EventTarget() : null;
const broadcastChan = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('sanctuary_sql_sync') : null;

let activeSnapshotListeners = 0;
let sharedEventSource: EventSource | null = null;
let sseReconnectTimer: any = null;

function notifyCollectionChange(collectionPath: string, broadcastToTabs = true) {
  const topCol = collectionPath.split('/')[0] || collectionPath;
  if (changeBus) {
    changeBus.dispatchEvent(new CustomEvent('change', { detail: { path: collectionPath, topCol } }));
  }
  if (broadcastToTabs) {
    try {
      broadcastChan?.postMessage({ path: collectionPath, topCol });
    } catch {}
  }
}

function ensureSseStream() {
  if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
  if (sharedEventSource || activeSnapshotListeners <= 0) return;

  try {
    const baseUrl = getApiBaseUrl();
    const url = `${baseUrl}/api/db/store/events`;
    const es = new EventSource(url);
    sharedEventSource = es;

    es.addEventListener('store_change', (ev: MessageEvent) => {
      try {
        const parsed = JSON.parse(ev.data || '{}');
        if (parsed?.path || parsed?.topCol) {
          notifyCollectionChange(parsed.path || parsed.topCol, false);
        }
      } catch {}
    });

    es.onerror = () => {
      if (sharedEventSource === es) {
        es.close();
        sharedEventSource = null;
      }
      if (activeSnapshotListeners > 0 && !sseReconnectTimer) {
        sseReconnectTimer = setTimeout(() => {
          sseReconnectTimer = null;
          ensureSseStream();
        }, 4000);
      }
    };
  } catch {}
}

function releaseSseStreamIfIdle() {
  if (activeSnapshotListeners <= 0) {
    if (sseReconnectTimer) {
      clearTimeout(sseReconnectTimer);
      sseReconnectTimer = null;
    }
    if (sharedEventSource) {
      try {
        sharedEventSource.close();
      } catch {}
      sharedEventSource = null;
    }
  }
}

function hydrateTimestamps<T = any>(value: T): T {
  if (!value || typeof value !== 'object') return value;
  if (value instanceof Timestamp) return value;
  if (Array.isArray(value)) {
    return value.map((item) => hydrateTimestamps(item)) as unknown as T;
  }
  const obj = value as Record<string, any>;
  if (
    typeof obj.seconds === 'number' &&
    Object.keys(obj).every((k) => k === 'seconds' || k === 'nanoseconds')
  ) {
    return new Timestamp(obj.seconds, Number(obj.nanoseconds || 0)) as unknown as T;
  }
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = hydrateTimestamps(v);
  }
  return out as T;
}

function getHeaders(): Record<string, string> {
  const token = restDbClient.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function readLocalCollection(collectionPath: string): Record<string, any> {
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_PREFIX + collectionPath);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalCollection(collectionPath: string, map: Record<string, any>) {
  try {
    localStorage.setItem(LOCAL_CACHE_PREFIX + collectionPath, JSON.stringify(map));
  } catch {}
}

export function collection(base: any, ...segments: string[]): SqlCollectionRef {
  const cleaned = segments.map((s) => String(s || '').replace(/^\/+|\/+$/g, '')).filter(Boolean);
  const basePath = base && typeof base === 'object' && typeof base.path === 'string' ? base.path : '';
  const fullPath = [basePath, ...cleaned].filter(Boolean).join('/');
  const parts = fullPath.split('/').filter(Boolean);
  return {
    __kind: 'collection',
    path: fullPath,
    id: parts[parts.length - 1] || '',
  };
}

export function doc(base: any, ...segments: string[]): SqlDocRef {
  const cleaned = segments.map((s) => String(s || '').replace(/^\/+|\/+$/g, '')).filter(Boolean);
  const basePath = base && typeof base === 'object' && typeof base.path === 'string' ? base.path : '';
  const allParts = [basePath, ...cleaned].filter(Boolean).join('/').split('/').filter(Boolean);
  if (allParts.length === 1) {
    const genId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    allParts.push(genId);
  }
  const fullPath = allParts.join('/');
  const id = allParts[allParts.length - 1] || '';
  const parentPath = allParts.slice(0, -1).join('/');
  return {
    __kind: 'doc',
    path: fullPath,
    id,
    parentPath,
  };
}

export function where(field: string, op: string, value: any): WhereConstraint {
  return { kind: 'where', field, op, value };
}

export function or(...filters: WhereConstraint[]): WhereConstraint {
  return { kind: 'or', filters };
}

export function orderBy(field: string, dir: 'asc' | 'desc' = 'asc'): QueryConstraint {
  return { kind: 'orderBy', field, dir };
}

export function limit(count: number): QueryConstraint {
  return { kind: 'limit', count };
}

export function query(target: SqlCollectionRef | SqlQueryRef, ...constraints: QueryConstraint[]): SqlQueryRef {
  const existingWhere = target.__kind === 'query' ? [...target.where] : [];
  const existingOrder = target.__kind === 'query' ? [...target.orderBy] : [];
  let limitVal = target.__kind === 'query' ? target.limit : undefined;

  for (const c of constraints) {
    if (c.kind === 'where' || c.kind === 'or') existingWhere.push(c);
    else if (c.kind === 'orderBy') existingOrder.push({ field: c.field, dir: c.dir });
    else if (c.kind === 'limit') limitVal = c.count;
  }

  return {
    __kind: 'query',
    path: target.path,
    where: existingWhere,
    orderBy: existingOrder,
    limit: limitVal,
  };
}

export function serverTimestamp() {
  return { __sqlOp: 'serverTimestamp' };
}

export function increment(value: number) {
  return { __sqlOp: 'increment', value };
}

export function arrayUnion(...items: any[]) {
  return { __sqlOp: 'arrayUnion', items };
}

export function arrayRemove(...items: any[]) {
  return { __sqlOp: 'arrayRemove', items };
}

export function deleteField() {
  return { __sqlOp: 'deleteField' };
}

function makeDocSnapshot<T = any>(docRef: SqlDocRef, data: T | null | undefined): DocSnapshot<T> {
  const hydrated = data ? hydrateTimestamps<T>(data) : null;
  const existsFlag = Boolean(hydrated);
  return {
    id: docRef.id,
    ref: docRef,
    exists: () => existsFlag,
    data: () => (existsFlag ? (hydrated as T) : undefined),
  };
}

function serializeForDiff(val: any): string {
  try {
    return JSON.stringify(val, (_k, v) => {
      if (v instanceof Timestamp) {
        return { __sqlTs: [v.seconds, v.nanoseconds] };
      }
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const sorted: Record<string, any> = {};
        for (const key of Object.keys(v).sort()) {
          sorted[key] = v[key];
        }
        return sorted;
      }
      return v;
    });
  } catch {
    return String(val);
  }
}

function makeQuerySnapshot<T = any>(
  collectionPath: string,
  rows: Array<{ id: string; data: T }>,
  prevDocs?: Array<DocSnapshot<T>>
): QuerySnapshot<T> {
  const docs = rows.map((r) =>
    makeDocSnapshot<T>(
      {
        __kind: 'doc',
        path: `${collectionPath}/${r.id}`,
        id: r.id,
        parentPath: collectionPath,
      },
      r.data
    )
  );

  const changes: Array<DocChange<T>> = [];
  if (!prevDocs) {
    docs.forEach((d, idx) => {
      changes.push({ type: 'added', doc: d, oldIndex: -1, newIndex: idx });
    });
  } else {
    const prevMap = new Map<string, { doc: DocSnapshot<T>; index: number; serialized: string }>();
    prevDocs.forEach((d, idx) => {
      prevMap.set(d.id, { doc: d, index: idx, serialized: serializeForDiff(d.data()) });
    });
    const currIds = new Set(docs.map((d) => d.id));

    prevDocs.forEach((prevDoc, oldIdx) => {
      if (!currIds.has(prevDoc.id)) {
        changes.push({ type: 'removed', doc: prevDoc, oldIndex: oldIdx, newIndex: -1 });
      }
    });

    docs.forEach((currDoc, newIdx) => {
      const prevEntry = prevMap.get(currDoc.id);
      if (!prevEntry) {
        changes.push({ type: 'added', doc: currDoc, oldIndex: -1, newIndex: newIdx });
      } else {
        const currSerialized = serializeForDiff(currDoc.data());
        if (prevEntry.serialized !== currSerialized) {
          changes.push({ type: 'modified', doc: currDoc, oldIndex: prevEntry.index, newIndex: newIdx });
        }
      }
    });
  }

  return {
    docs,
    empty: docs.length === 0,
    size: docs.length,
    forEach: (cb) => docs.forEach(cb),
    docChanges: () => changes,
  };
}

function resolveLocalOps(existing: Record<string, any>, patch: Record<string, any>): Record<string, any> {
  const next = { ...existing };
  for (const [k, v] of Object.entries(patch || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && '__sqlOp' in v) {
      const op = (v as any).__sqlOp;
      if (op === 'increment') next[k] = Number(next[k] || 0) + Number((v as any).value || 0);
      else if (op === 'serverTimestamp') next[k] = new Date().toISOString();
      else if (op === 'arrayUnion') {
        const cur = Array.isArray(next[k]) ? [...next[k]] : [];
        for (const item of (v as any).items || []) {
          if (!cur.some((x) => JSON.stringify(x) === JSON.stringify(item))) cur.push(item);
        }
        next[k] = cur;
      } else if (op === 'arrayRemove') {
        const cur = Array.isArray(next[k]) ? [...next[k]] : [];
        const rem = new Set(((v as any).items || []).map((x: any) => JSON.stringify(x)));
        next[k] = cur.filter((x) => !rem.has(JSON.stringify(x)));
      } else if (op === 'deleteField') {
        delete next[k];
      }
    } else {
      next[k] = v;
    }
  }
  return next;
}

function toComparableLocal(val: any): any {
  if (val && typeof val === 'object') {
    if (typeof val.toMillis === 'function') return val.toMillis();
    if (typeof val.seconds === 'number') return val.seconds * 1000;
  }
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val)) {
    const parsed = Date.parse(val);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return val;
}

function matchLocalWhere(data: any, c: WhereConstraint): boolean {
  if (c.kind === 'or') return c.filters.some((sub) => matchLocalWhere(data, sub));
  const rawVal = data?.[c.field];
  const val = toComparableLocal(rawVal);
  const compTarget = toComparableLocal(c.value);
  switch (c.op) {
    case '==':
      return val === compTarget;
    case '!=':
      return val !== compTarget;
    case '<':
      return val < compTarget;
    case '<=':
      return val <= compTarget;
    case '>':
      return val > compTarget;
    case '>=':
      return val >= compTarget;
    case 'in':
      return Array.isArray(c.value) && c.value.includes(rawVal);
    case 'not-in':
      return Array.isArray(c.value) && !c.value.includes(rawVal);
    case 'array-contains':
      return Array.isArray(rawVal) && rawVal.includes(c.value);
    case 'array-contains-any':
      return Array.isArray(rawVal) && Array.isArray(c.value) && c.value.some((t) => rawVal.includes(t));
    default:
      return true;
  }
}

export async function getDoc<T = any>(docRef: SqlDocRef): Promise<DocSnapshot<T>> {
  try {
    const res = await apiFetch(`/api/db/store/doc?path=${encodeURIComponent(docRef.path)}`, {
      method: 'GET',
      headers: getHeaders(),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.exists && json.data) {
        const colCache = readLocalCollection(docRef.parentPath);
        colCache[docRef.id] = json.data;
        writeLocalCollection(docRef.parentPath, colCache);
        return makeDocSnapshot<T>(docRef, json.data);
      }
      return makeDocSnapshot<T>(docRef, null);
    }
  } catch {}
  const cached = readLocalCollection(docRef.parentPath)[docRef.id];
  return makeDocSnapshot<T>(docRef, cached || null);
}

export async function getDocs<T = any>(target: SqlCollectionRef | SqlQueryRef): Promise<QuerySnapshot<T>> {
  const qPayload =
    target.__kind === 'query'
      ? { path: target.path, where: target.where, orderBy: target.orderBy, limit: target.limit }
      : { path: target.path, where: [], orderBy: [] };

  try {
    const res = await apiFetch('/api/db/store/query', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders(),
      },
      body: JSON.stringify(qPayload),
    });
    if (res.ok) {
      const json = await res.json();
      const rows = Array.isArray(json.docs) ? json.docs : [];
      if (qPayload.where.length === 0) {
        const cacheMap: Record<string, any> = {};
        rows.forEach((r: any) => {
          cacheMap[r.id] = r.data;
        });
        writeLocalCollection(target.path, cacheMap);
      }
      return makeQuerySnapshot<T>(target.path, rows);
    }
  } catch {}

  const cachedMap = readLocalCollection(target.path);
  let items = Object.entries(cachedMap).map(([id, data]) => ({ id, data }));
  if (qPayload.where.length > 0) {
    items = items.filter((item) => qPayload.where.every((c) => matchLocalWhere(item.data, c)));
  }
  if (qPayload.orderBy.length > 0) {
    items.sort((a, b) => {
      for (const ob of qPayload.orderBy) {
        const an = toComparableLocal(a.data?.[ob.field]);
        const bn = toComparableLocal(b.data?.[ob.field]);
        if (an === bn) continue;
        if (an === undefined || an === null) return ob.dir === 'desc' ? 1 : -1;
        if (bn === undefined || bn === null) return ob.dir === 'desc' ? -1 : 1;
        const cmp = an < bn ? -1 : 1;
        return ob.dir === 'desc' ? -cmp : cmp;
      }
      return 0;
    });
  }
  if (typeof qPayload.limit === 'number' && qPayload.limit > 0) {
    items = items.slice(0, qPayload.limit);
  }
  return makeQuerySnapshot<T>(target.path, items);
}

export async function setDoc(docRef: SqlDocRef, data: Record<string, any>, options?: { merge?: boolean }): Promise<void> {
  const merge = Boolean(options?.merge);
  const colCache = readLocalCollection(docRef.parentPath);
  const previousLocal = colCache[docRef.id];
  const updatedLocal = merge ? resolveLocalOps(previousLocal || {}, data) : resolveLocalOps({}, data);
  updatedLocal.id = docRef.id;
  colCache[docRef.id] = updatedLocal;
  writeLocalCollection(docRef.parentPath, colCache);
  notifyCollectionChange(docRef.parentPath);

  const res = await apiFetch('/api/db/store/mutate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getHeaders(),
    },
    body: JSON.stringify({ path: docRef.path, data, merge }),
  });

  if (res.status === 403) {
    // Rollback optimistic local write when server rejects permission, matching Firestore Security Rules
    const rollback = readLocalCollection(docRef.parentPath);
    if (previousLocal !== undefined) rollback[docRef.id] = previousLocal;
    else delete rollback[docRef.id];
    writeLocalCollection(docRef.parentPath, rollback);
    notifyCollectionChange(docRef.parentPath);
    const errJson = await res.json().catch(() => ({}));
    throw new Error(errJson?.error || 'permission-denied: Missing or insufficient permissions.');
  }

  if (res.ok) {
    const json = await res.json().catch(() => null);
    if (json?.data) {
      const latest = readLocalCollection(docRef.parentPath);
      latest[docRef.id] = json.data;
      writeLocalCollection(docRef.parentPath, latest);
      notifyCollectionChange(docRef.parentPath);
    }
  }
}

export async function updateDoc(docRef: SqlDocRef, data: Record<string, any>): Promise<void> {
  return setDoc(docRef, data, { merge: true });
}

export async function addDoc(colRef: SqlCollectionRef, data: Record<string, any>): Promise<SqlDocRef> {
  const res = await apiFetch('/api/db/store/mutate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getHeaders(),
    },
    body: JSON.stringify({ path: colRef.path, data, merge: false, isAdd: true }),
  });

  if (res.status === 403) {
    const errJson = await res.json().catch(() => ({}));
    throw new Error(errJson?.error || 'permission-denied: Missing or insufficient permissions.');
  }

  let newId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  let savedData = resolveLocalOps({}, data);

  if (res.ok) {
    const json = await res.json().catch(() => null);
    if (json?.id) newId = json.id;
    if (json?.data) savedData = json.data;
  }

  savedData.id = newId;
  const colCache = readLocalCollection(colRef.path);
  colCache[newId] = savedData;
  writeLocalCollection(colRef.path, colCache);
  notifyCollectionChange(colRef.path);

  return {
    __kind: 'doc',
    path: `${colRef.path}/${newId}`,
    id: newId,
    parentPath: colRef.path,
  };
}

export async function deleteDoc(docRef: SqlDocRef): Promise<void> {
  const colCache = readLocalCollection(docRef.parentPath);
  const prev = colCache[docRef.id];
  delete colCache[docRef.id];
  writeLocalCollection(docRef.parentPath, colCache);
  notifyCollectionChange(docRef.parentPath);

  const res = await apiFetch(`/api/db/store/doc?path=${encodeURIComponent(docRef.path)}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });

  if (res.status === 403) {
    if (prev !== undefined) {
      const rollback = readLocalCollection(docRef.parentPath);
      rollback[docRef.id] = prev;
      writeLocalCollection(docRef.parentPath, rollback);
      notifyCollectionChange(docRef.parentPath);
    }
    const errJson = await res.json().catch(() => ({}));
    throw new Error(errJson?.error || 'permission-denied: Missing or insufficient permissions.');
  }
}

export function writeBatch(_dbRef?: any) {
  const ops: Array<() => Promise<void>> = [];
  return {
    set(docRef: SqlDocRef, data: Record<string, any>, options?: { merge?: boolean }) {
      ops.push(() => setDoc(docRef, data, options));
    },
    update(docRef: SqlDocRef, data: Record<string, any>) {
      ops.push(() => updateDoc(docRef, data));
    },
    delete(docRef: SqlDocRef) {
      ops.push(() => deleteDoc(docRef));
    },
    async commit() {
      await Promise.all(ops.map((fn) => fn()));
    },
  };
}

export async function runTransaction<T = any>(
  _dbRef: any,
  updateFunction: (transaction: {
    get: <D = any>(docRef: SqlDocRef) => Promise<DocSnapshot<D>>;
    set: (docRef: SqlDocRef, data: Record<string, any>, options?: { merge?: boolean }) => void;
    update: (docRef: SqlDocRef, data: Record<string, any>) => void;
    delete: (docRef: SqlDocRef) => void;
  }) => Promise<T>
): Promise<T> {
  const pendingWrites: Array<() => Promise<void>> = [];
  const tx = {
    get: <D = any>(docRef: SqlDocRef) => getDoc<D>(docRef),
    set: (docRef: SqlDocRef, data: Record<string, any>, options?: { merge?: boolean }) => {
      pendingWrites.push(() => setDoc(docRef, data, options));
    },
    update: (docRef: SqlDocRef, data: Record<string, any>) => {
      pendingWrites.push(() => updateDoc(docRef, data));
    },
    delete: (docRef: SqlDocRef) => {
      pendingWrites.push(() => deleteDoc(docRef));
    },
  };
  const result = await updateFunction(tx);
  for (const writeOp of pendingWrites) {
    await writeOp();
  }
  return result;
}

export function onSnapshot<T = any>(
  target: SqlDocRef | SqlCollectionRef | SqlQueryRef,
  onNext: (snapshot: any) => void,
  onError?: (err: any) => void
): () => void {
  let active = true;
  const targetParent = target.__kind === 'doc' ? target.parentPath : target.path;
  const targetTop = targetParent.split('/')[0] || targetParent;

  activeSnapshotListeners += 1;
  ensureSseStream();

  let previousDocs: Array<DocSnapshot<T>> | null = null;
  let previousDocState: string | null = null;

  const fetchLatest = async () => {
    if (!active) return;
    try {
      if (target.__kind === 'doc') {
        const snap = await getDoc<T>(target);
        if (!active) return;
        const currentState = serializeForDiff({ exists: snap.exists(), data: snap.data() ?? null });
        if (previousDocState === null || previousDocState !== currentState) {
          previousDocState = currentState;
          onNext(snap);
        }
      } else {
        const rawSnap = await getDocs<T>(target);
        if (!active) return;
        const rows = rawSnap.docs.map((d) => ({ id: d.id, data: d.data() as T }));
        const snap = makeQuerySnapshot<T>(target.path, rows, previousDocs ?? undefined);
        const orderChanged =
          previousDocs !== null &&
          (previousDocs.length !== snap.docs.length ||
            previousDocs.some((d, i) => d.id !== snap.docs[i]?.id));
        if (previousDocs === null || snap.docChanges().length > 0 || orderChanged) {
          previousDocs = snap.docs;
          onNext(snap);
        }
      }
    } catch (err) {
      if (active && onError) onError(err);
    }
  };

  void fetchLatest();

  const onLocalChange = (ev: Event) => {
    const detail = (ev as CustomEvent).detail;
    if (!detail || detail.path === targetParent || detail.topCol === targetTop) {
      void fetchLatest();
    }
  };

  const onBroadcast = (ev: MessageEvent) => {
    const detail = ev.data;
    if (!detail || detail.path === targetParent || detail.topCol === targetTop) {
      void fetchLatest();
    }
  };

  changeBus?.addEventListener('change', onLocalChange);
  broadcastChan?.addEventListener('message', onBroadcast);

  const pollTimer = setInterval(() => {
    if (active && typeof document !== 'undefined' && document.visibilityState === 'visible') {
      void fetchLatest();
    }
  }, 20000);

  return () => {
    active = false;
    activeSnapshotListeners = Math.max(0, activeSnapshotListeners - 1);
    releaseSseStreamIfIdle();
    changeBus?.removeEventListener('change', onLocalChange);
    broadcastChan?.removeEventListener('message', onBroadcast);
    clearInterval(pollTimer);
  };
}
