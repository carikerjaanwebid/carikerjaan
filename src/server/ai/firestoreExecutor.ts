import crypto from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminFirestore, loadFirebaseAppletConfig } from '../firebaseAdmin.ts';

export const SERVER_TIMESTAMP = Symbol('SERVER_TIMESTAMP');

export type FirestoreWriteData = Record<string, unknown>;

export interface RestFirestoreValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: RestFirestoreValue[] };
  mapValue?: { fields?: Record<string, RestFirestoreValue> };
}

export interface RestFirestoreDocument {
  name: string;
  fields?: Record<string, RestFirestoreValue>;
  createTime?: string;
  updateTime?: string;
}

export interface QueryFilter {
  field: string;
  op: 'EQUAL' | 'NOT_EQUAL' | 'GREATER_THAN_OR_EQUAL' | 'LESS_THAN_OR_EQUAL';
  value: unknown;
}

export interface ListOptions {
  filters?: QueryFilter[];
  orderBy?: { field: string; direction: 'ASCENDING' | 'DESCENDING' };
  limit?: number;
}

export interface BatchWriteSpec {
  type: 'create' | 'set' | 'update' | 'delete';
  collection: string;
  docId: string;
  data?: FirestoreWriteData;
}

export function generateFirestoreId(prefix = ''): string {
  const rand = crypto.randomBytes(9).toString('hex');
  return prefix ? `${prefix}_${rand}` : `ai_${rand}`;
}

export function encodeFirestoreValue(value: unknown): RestFirestoreValue {
  if (value === null || value === undefined) {
    return { nullValue: null };
  }
  if (typeof value === 'boolean') {
    return { booleanValue: value };
  }
  if (typeof value === 'number') {
    if (Number.isInteger(value)) {
      return { integerValue: String(value) };
    }
    return { doubleValue: value };
  }
  if (typeof value === 'string') {
    return { stringValue: value };
  }
  if (value instanceof Date) {
    return { timestampValue: value.toISOString() };
  }
  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value
          .filter((v) => v !== undefined && v !== SERVER_TIMESTAMP)
          .map((v) => encodeFirestoreValue(v)),
      },
    };
  }
  if (typeof value === 'object') {
    const fields: Record<string, RestFirestoreValue> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined && v !== SERVER_TIMESTAMP) {
        fields[k] = encodeFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}

export function decodeFirestoreValue(value: RestFirestoreValue | undefined): unknown {
  if (!value) return undefined;
  if ('nullValue' in value) return null;
  if (value.stringValue !== undefined) return value.stringValue;
  if (value.integerValue !== undefined) return Number(value.integerValue);
  if (value.doubleValue !== undefined) return Number(value.doubleValue);
  if (value.booleanValue !== undefined) return value.booleanValue;
  if (value.timestampValue !== undefined) return value.timestampValue;
  if (value.arrayValue !== undefined) {
    return (value.arrayValue.values || []).map((item) => decodeFirestoreValue(item));
  }
  if (value.mapValue !== undefined) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value.mapValue.fields || {})) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

export function decodeRestDocument(doc: RestFirestoreDocument): Record<string, unknown> {
  const id = doc.name.split('/').pop() || '';
  const result: Record<string, unknown> = { id };
  if (!doc.fields) return result;
  for (const [k, v] of Object.entries(doc.fields)) {
    result[k] = decodeFirestoreValue(v);
  }
  return result;
}

function toAdminSdkPayload(data: FirestoreWriteData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    if (v === SERVER_TIMESTAMP) {
      out[k] = FieldValue.serverTimestamp();
    } else {
      out[k] = v;
    }
  }
  return out;
}

function splitRestFieldsAndTransforms(data: FirestoreWriteData): {
  fields: Record<string, RestFirestoreValue>;
  fieldPaths: string[];
  transforms: Array<{ fieldPath: string; setToServerValue: 'REQUEST_TIME' }>;
} {
  const fields: Record<string, RestFirestoreValue> = {};
  const fieldPaths: string[] = [];
  const transforms: Array<{ fieldPath: string; setToServerValue: 'REQUEST_TIME' }> = [];

  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    if (v === SERVER_TIMESTAMP) {
      transforms.push({ fieldPath: k, setToServerValue: 'REQUEST_TIME' });
    } else {
      fields[k] = encodeFirestoreValue(v);
      fieldPaths.push(k);
    }
  }
  return { fields, fieldPaths, transforms };
}

function normalizeAdminSdkRecord(id: string, data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = { id };
  for (const [k, v] of Object.entries(data)) {
    if (v && typeof v === 'object' && 'toDate' in v && typeof (v as { toDate: () => Date }).toDate === 'function') {
      result[k] = (v as { toDate: () => Date }).toDate().toISOString();
    } else {
      result[k] = v;
    }
  }
  return result;
}

function hasServiceAccountCredentials(): boolean {
  return Boolean(process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY);
}

export class AdminFirestoreExecutor {
  private readonly projectId: string;
  private readonly databaseId: string;
  private readonly idToken?: string;

  constructor(idToken?: string) {
    const cfg = loadFirebaseAppletConfig();
    this.projectId = process.env.FIREBASE_PROJECT_ID || cfg.projectId;
    this.databaseId = process.env.FIREBASE_DATABASE_ID || cfg.firestoreDatabaseId || '(default)';
    this.idToken = idToken;
  }

  private get docRootPath(): string {
    return `projects/${this.projectId}/databases/${this.databaseId}/documents`;
  }

  private get baseUrl(): string {
    return `https://firestore.googleapis.com/v1/${this.docRootPath}`;
  }

  private getRestHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.idToken) {
      headers.Authorization = `Bearer ${this.idToken}`;
    }
    return headers;
  }

  private async shouldTryAdminSdk(): Promise<boolean> {
    return hasServiceAccountCredentials() || !this.idToken;
  }

  async getDoc(collection: string, docId: string): Promise<Record<string, unknown> | null> {
    if (await this.shouldTryAdminSdk()) {
      try {
        const db = getAdminFirestore();
        const snap = await db.collection(collection).doc(docId).get();
        if (!snap.exists) return null;
        return normalizeAdminSdkRecord(snap.id, snap.data() || {});
      } catch {
        if (!this.idToken) throw new Error('Firestore Admin SDK gagal diakses.');
      }
    }

    const resp = await fetch(`${this.baseUrl}/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}`, {
      method: 'GET',
      headers: this.getRestHeaders(),
    });
    if (resp.status === 404) return null;
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(`Firestore REST getDoc (${collection}/${docId}) gagal [${resp.status}]: ${txt}`);
    }
    const doc = (await resp.json()) as RestFirestoreDocument;
    return decodeRestDocument(doc);
  }

  async listDocs(collection: string, options: ListOptions = {}): Promise<Array<Record<string, unknown>>> {
    const maxLimit = Math.min(Math.max(options.limit || 200, 1), 1000);

    if (await this.shouldTryAdminSdk()) {
      try {
        const db = getAdminFirestore();
        let ref: FirebaseFirestore.Query = db.collection(collection);
        for (const f of options.filters || []) {
          const opMap: Record<QueryFilter['op'], FirebaseFirestore.WhereFilterOp> = {
            EQUAL: '==',
            NOT_EQUAL: '!=',
            GREATER_THAN_OR_EQUAL: '>=',
            LESS_THAN_OR_EQUAL: '<=',
          };
          ref = ref.where(f.field, opMap[f.op], f.value);
        }
        if (options.orderBy) {
          ref = ref.orderBy(options.orderBy.field, options.orderBy.direction === 'DESCENDING' ? 'desc' : 'asc');
        }
        const snap = await ref.limit(maxLimit).get();
        return snap.docs.map((d) => normalizeAdminSdkRecord(d.id, d.data()));
      } catch {
        if (!this.idToken) throw new Error('Firestore Admin SDK listDocs gagal.');
      }
    }

    const structuredQuery: Record<string, unknown> = {
      from: [{ collectionId: collection }],
      limit: maxLimit,
    };

    if (options.filters && options.filters.length > 0) {
      const fieldFilters = options.filters.map((f) => ({
        fieldFilter: {
          field: { fieldPath: f.field },
          op: f.op,
          value: encodeFirestoreValue(f.value),
        },
      }));
      structuredQuery.where =
        fieldFilters.length === 1
          ? fieldFilters[0]
          : { compositeFilter: { op: 'AND', filters: fieldFilters } };
    }

    if (options.orderBy) {
      structuredQuery.orderBy = [
        {
          field: { fieldPath: options.orderBy.field },
          direction: options.orderBy.direction,
        },
      ];
    }

    const resp = await fetch(`${this.baseUrl}:runQuery`, {
      method: 'POST',
      headers: this.getRestHeaders(),
      body: JSON.stringify({ structuredQuery }),
    });
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(`Firestore REST listDocs (${collection}) gagal [${resp.status}]: ${txt}`);
    }
    const rows = (await resp.json()) as Array<{ document?: RestFirestoreDocument }>;
    return rows
      .map((r) => r.document)
      .filter((d): d is RestFirestoreDocument => Boolean(d && d.name))
      .map(decodeRestDocument);
  }

  async commitBatch(writes: BatchWriteSpec[]): Promise<void> {
    if (writes.length === 0) return;

    if (await this.shouldTryAdminSdk()) {
      try {
        const db = getAdminFirestore();
        const batch = db.batch();
        for (const w of writes) {
          const ref = db.collection(w.collection).doc(w.docId);
          if (w.type === 'delete') {
            batch.delete(ref);
          } else if (w.type === 'update') {
            batch.update(ref, toAdminSdkPayload(w.data || {}));
          } else if (w.type === 'create') {
            batch.create(ref, toAdminSdkPayload(w.data || {}));
          } else {
            batch.set(ref, toAdminSdkPayload(w.data || {}));
          }
        }
        await batch.commit();
        return;
      } catch {
        if (!this.idToken) throw new Error('Firestore Admin SDK commitBatch gagal.');
      }
    }

    const restWrites = writes.map((w) => {
      const name = `${this.docRootPath}/${w.collection}/${w.docId}`;
      if (w.type === 'delete') {
        return { delete: name };
      }
      const { fields, fieldPaths, transforms } = splitRestFieldsAndTransforms(w.data || {});
      const entry: Record<string, unknown> = {
        update: {
          name,
          fields,
        },
      };
      if (w.type === 'update') {
        entry.updateMask = { fieldPaths };
        entry.currentDocument = { exists: true };
      } else if (w.type === 'create') {
        entry.currentDocument = { exists: false };
      }
      if (transforms.length > 0) {
        entry.updateTransforms = transforms;
      }
      return entry;
    });

    const resp = await fetch(`${this.baseUrl}:commit`, {
      method: 'POST',
      headers: this.getRestHeaders(),
      body: JSON.stringify({ writes: restWrites }),
    });
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(`Firestore REST commitBatch gagal [${resp.status}]: ${txt}`);
    }
  }

  async createDoc(collection: string, docId: string | null, data: FirestoreWriteData): Promise<string> {
    const finalId = docId || generateFirestoreId();
    await this.commitBatch([{ type: 'create', collection, docId: finalId, data }]);
    return finalId;
  }

  async setDoc(collection: string, docId: string, data: FirestoreWriteData): Promise<void> {
    await this.commitBatch([{ type: 'set', collection, docId, data }]);
  }

  async updateDoc(collection: string, docId: string, data: FirestoreWriteData): Promise<void> {
    await this.commitBatch([{ type: 'update', collection, docId, data }]);
  }

  async deleteDoc(collection: string, docId: string): Promise<void> {
    await this.commitBatch([{ type: 'delete', collection, docId }]);
  }
}
