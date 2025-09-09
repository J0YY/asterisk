import Dexie, { Table } from 'dexie';
import type { LocalAnnotation } from '@asterisk/shared';

export type PendingOp = {
  id: string; // uuid
  type: 'create' | 'update' | 'delete';
  payload: unknown;
  createdAt: string;
};

export type KeyRecord = {
  id: string; // 'device' | `space:${spaceId}`
  value: unknown;
};

export type Settings = {
  id: string; // singleton key e.g., 'settings'
  whispers: 'on' | 'off' | 'auto';
  aiProvider?: 'openai' | 'ollamaLocal';
};

export class AsteriskDB extends Dexie {
  annotations!: Table<LocalAnnotation, string>;
  pending!: Table<PendingOp, string>;
  keys!: Table<KeyRecord, string>;
  settings!: Table<Settings, string>;

  constructor() {
    super('asterisk');
    this.version(1).stores({
      annotations:
        'id, spaceId, urlHash, createdAt, updatedAt, [spaceId+urlHash], [urlHash+createdAt] ',
      pending: 'id, createdAt',
      keys: 'id',
      settings: 'id'
    });
  }
}

export const db = new AsteriskDB();


