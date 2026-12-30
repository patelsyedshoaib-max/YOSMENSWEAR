import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MongoClient, type Collection, type Db, type Document } from 'mongodb';
import type {
  ActivityLogDoc,
  AdminDoc,
  CollectionName,
  CustomerDoc,
  OtpChallengeDoc,
  RewardDoc,
  StampCardDoc,
  StampHistoryDoc,
} from './types.ts';

type Filter<T> = Partial<T>;

export interface CollectionRepo<T extends { _id: string }> {
  findOne(filter: Filter<T>): Promise<T | null>;
  findAll(filter?: Filter<T>, sortDescField?: keyof T): Promise<T[]>;
  insertOne(doc: T): Promise<T>;
  updateOne(id: string, patch: Partial<T>): Promise<T | null>;
  deleteOne(id: string): Promise<void>;
  count(filter?: Filter<T>): Promise<number>;
}

export interface DatabaseContext {
  engine: 'mongodb' | 'local-mongodb-store';
  Customers: CollectionRepo<CustomerDoc>;
  Admins: CollectionRepo<AdminDoc>;
  StampCards: CollectionRepo<StampCardDoc>;
  StampHistory: CollectionRepo<StampHistoryDoc>;
  Rewards: CollectionRepo<RewardDoc>;
  ActivityLogs: CollectionRepo<ActivityLogDoc>;
  OtpChallenges: CollectionRepo<OtpChallengeDoc>;
  close(): Promise<void>;
}

function matchesFilter<T extends Record<string, unknown>>(
  doc: T,
  filter?: Partial<T>
): boolean {
  if (!filter) return true;
  for (const [key, value] of Object.entries(filter)) {
    if (value !== undefined && doc[key] !== value) {
      return false;
    }
  }
  return true;
}

class MongoCollectionAdapter<T extends { _id: string }> implements CollectionRepo<T> {
  private col: Collection<Document>;

  constructor(db: Db, name: CollectionName) {
    this.col = db.collection(name);
  }

  async findOne(filter: Filter<T>): Promise<T | null> {
    const doc = await this.col.findOne(filter as Document);
    return (doc as unknown as T) ?? null;
  }

  async findAll(filter?: Filter<T>, sortDescField?: keyof T): Promise<T[]> {
    const cursor = this.col.find((filter ?? {}) as Document);
    if (sortDescField) {
      cursor.sort({ [String(sortDescField)]: -1 });
    }
    const docs = await cursor.toArray();
    return docs as unknown as T[];
  }

  async insertOne(doc: T): Promise<T> {
    await this.col.insertOne(doc as unknown as Document);
    return doc;
  }

  async updateOne(id: string, patch: Partial<T>): Promise<T | null> {
    await this.col.updateOne({ _id: id } as Document, { $set: patch as Document });
    return this.findOne({ _id: id } as Filter<T>);
  }

  async deleteOne(id: string): Promise<void> {
    await this.col.deleteOne({ _id: id } as Document);
  }

  async count(filter?: Filter<T>): Promise<number> {
    return this.col.countDocuments((filter ?? {}) as Document);
  }
}

/**
 * Atomic disk-persisted JSON collection store used when MONGODB_URI is not configured
 * in the runtime environment. Uses /tmp on read-only serverless runtimes (e.g. Netlify).
 */
class DiskCollectionAdapter<T extends { _id: string }> implements CollectionRepo<T> {
  private filePath: string;
  private cache: T[] | null = null;

  constructor(dataDir: string, name: CollectionName) {
    fs.mkdirSync(dataDir, { recursive: true });
    this.filePath = path.join(dataDir, `${name}.json`);
  }

  private load(): T[] {
    if (this.cache) return this.cache;
    if (!fs.existsSync(this.filePath)) {
      this.cache = [];
      return this.cache;
    }
    try {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw);
      this.cache = Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      this.cache = [];
    }
    return this.cache;
  }

  private save(docs: T[]): void {
    this.cache = docs;
    const tmpPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(docs, null, 2), 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  async findOne(filter: Filter<T>): Promise<T | null> {
    const docs = this.load();
    const found = docs.find((d) =>
      matchesFilter(d as unknown as Record<string, unknown>, filter as Record<string, unknown>)
    );
    return found ? { ...found } : null;
  }

  async findAll(filter?: Filter<T>, sortDescField?: keyof T): Promise<T[]> {
    const docs = this.load();
    const filtered = docs
      .filter((d) =>
        matchesFilter(d as unknown as Record<string, unknown>, filter as Record<string, unknown>)
      )
      .map((d) => ({ ...d }));

    if (sortDescField) {
      filtered.sort((a, b) => {
        const av = String(a[sortDescField] ?? '');
        const bv = String(b[sortDescField] ?? '');
        return bv.localeCompare(av);
      });
    }
    return filtered;
  }

  async insertOne(doc: T): Promise<T> {
    const docs = this.load();
    const copy = { ...doc };
    docs.push(copy);
    this.save(docs);
    return { ...copy };
  }

  async updateOne(id: string, patch: Partial<T>): Promise<T | null> {
    const docs = this.load();
    const index = docs.findIndex((d) => d._id === id);
    if (index === -1) return null;
    const updated = { ...docs[index], ...patch, _id: id };
    docs[index] = updated;
    this.save(docs);
    return { ...updated };
  }

  async deleteOne(id: string): Promise<void> {
    const docs = this.load();
    const next = docs.filter((d) => d._id !== id);
    this.save(next);
  }

  async count(filter?: Filter<T>): Promise<number> {
    const docs = this.load();
    if (!filter || Object.keys(filter).length === 0) return docs.length;
    return docs.filter((d) =>
      matchesFilter(d as unknown as Record<string, unknown>, filter as Record<string, unknown>)
    ).length;
  }
}

let dbPromise: Promise<DatabaseContext> | null = null;

export function getDatabase(): Promise<DatabaseContext> {
  if (!dbPromise) {
    dbPromise = connectDatabase().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

function normalizeMongoUri(raw: string | undefined): string {
  if (!raw) return '';
  return raw.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
}

function isTlsAlert80Error(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('SSL alert number 80') ||
    msg.includes('tlsv1 alert internal error') ||
    msg.includes('ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR')
  );
}

function describeMongoFailure(err: unknown): string {
  if (isTlsAlert80Error(err)) {
    return 'MongoDB Atlas rejected the TLS handshake (SSL alert 80). Add 0.0.0.0/0 (or your server outbound IP) under MongoDB Atlas -> Network Access -> IP Access List, and verify the cluster is active and unpaused.';
  }
  const msg = err instanceof Error ? err.message : String(err);
  // Strip any accidental credentials if a driver message ever echoed a URI
  return msg.replace(/mongodb(\+srv)?:\/\/[^\s@]+@/gi, 'mongodb$1://***@');
}

async function tryConnectMongo(
  uri: string,
  dbName: string,
  forceIpv4: boolean
): Promise<MongoClient> {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
    socketTimeoutMS: 10000,
    maxPoolSize: 10,
    autoSelectFamily: false,
    ...(forceIpv4 ? { family: 4 } : {}),
  });

  try {
    await client.connect();
    await client.db(dbName).command({ ping: 1 });
    return client;
  } catch (err) {
    await client.close().catch(() => undefined);
    throw err;
  }
}

async function connectDatabase(): Promise<DatabaseContext> {
  const uri = normalizeMongoUri(process.env.MONGODB_URI);
  const dbName = process.env.MONGODB_DB_NAME?.trim() || 'yos_mens_wear';

  if (uri) {
    const hasValidScheme =
      uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');

    if (!hasValidScheme) {
      console.warn(
        '[YOS DB] MONGODB_URI must start with "mongodb://" or "mongodb+srv://". Using local fallback store.'
      );
    } else {
      let client: MongoClient | null = null;
      try {
        try {
          client = await tryConnectMongo(uri, dbName, false);
        } catch (firstErr) {
          // Retry once forcing IPv4 in case only IPv4 egress is allowlisted or routable
          if (isTlsAlert80Error(firstErr)) {
            client = await tryConnectMongo(uri, dbName, true);
          } else {
            throw firstErr;
          }
        }

        const db = client.db(dbName);

        await Promise.all([
          db.collection('Customers').createIndex({ mobileNumber: 1 }, { unique: true }),
          db.collection('Admins').createIndex({ username: 1 }, { unique: true }),
          db.collection('Admins').createIndex({ mobileNumber: 1 }, { sparse: true }),
          db.collection('StampCards').createIndex({ customerId: 1 }, { unique: true }),
          db.collection('StampHistory').createIndex({ customerId: 1, createdAt: -1 }),
          db.collection('Rewards').createIndex({ customerId: 1, completedAt: -1 }),
          db.collection('ActivityLogs').createIndex({ createdAt: -1 }),
          db.collection('OtpChallenges').createIndex({ mobileNumber: 1 }),
        ]);

        console.log(`[YOS DB] Connected to MongoDB database "${dbName}".`);

        const connectedClient = client;
        return {
          engine: 'mongodb',
          Customers: new MongoCollectionAdapter<CustomerDoc>(db, 'Customers'),
          Admins: new MongoCollectionAdapter<AdminDoc>(db, 'Admins'),
          StampCards: new MongoCollectionAdapter<StampCardDoc>(db, 'StampCards'),
          StampHistory: new MongoCollectionAdapter<StampHistoryDoc>(db, 'StampHistory'),
          Rewards: new MongoCollectionAdapter<RewardDoc>(db, 'Rewards'),
          ActivityLogs: new MongoCollectionAdapter<ActivityLogDoc>(db, 'ActivityLogs'),
          OtpChallenges: new MongoCollectionAdapter<OtpChallengeDoc>(db, 'OtpChallenges'),
          close: () => connectedClient.close(),
        };
      } catch (err) {
        if (client) {
          await client.close().catch(() => undefined);
        }
        console.warn(
          '[YOS DB] Could not reach MONGODB_URI; falling back to local store:',
          describeMongoFailure(err)
        );
      }
    }
  }

  const isServerless = Boolean(
    process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
  );
  const dataDir = isServerless
    ? path.join(os.tmpdir(), 'yos_mongodb')
    : path.resolve(process.cwd(), '.data', 'yos_mongodb');

  if (isServerless) {
    console.warn(
      '[YOS DB] Running on Netlify without MONGODB_URI — set MONGODB_URI in Netlify Environment Variables for permanent MongoDB Atlas persistence.'
    );
  } else {
    console.log(`[YOS DB] Persisting collections locally in ${dataDir}`);
  }

  return {
    engine: 'local-mongodb-store',
    Customers: new DiskCollectionAdapter<CustomerDoc>(dataDir, 'Customers'),
    Admins: new DiskCollectionAdapter<AdminDoc>(dataDir, 'Admins'),
    StampCards: new DiskCollectionAdapter<StampCardDoc>(dataDir, 'StampCards'),
    StampHistory: new DiskCollectionAdapter<StampHistoryDoc>(dataDir, 'StampHistory'),
    Rewards: new DiskCollectionAdapter<RewardDoc>(dataDir, 'Rewards'),
    ActivityLogs: new DiskCollectionAdapter<ActivityLogDoc>(dataDir, 'ActivityLogs'),
    OtpChallenges: new DiskCollectionAdapter<OtpChallengeDoc>(dataDir, 'OtpChallenges'),
    close: async () => undefined,
  };
}
