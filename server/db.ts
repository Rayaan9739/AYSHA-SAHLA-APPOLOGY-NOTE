import { Pool, type PoolClient } from 'pg';
import { DEFAULT_SURPRISE_CONFIG, type SurpriseConfig } from '../src/config/surpriseConfig';

let pool: Pool | null = null;
let schemaPromise: Promise<void> | null = null;

export class DatabaseUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseUnavailableError';
  }
}

export function getPool(): Pool {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new DatabaseUnavailableError('DATABASE_URL is not configured.');
  }

  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new DatabaseUnavailableError('DATABASE_URL is invalid.');
  }
  if (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:') {
    throw new DatabaseUnavailableError('DATABASE_URL must use PostgreSQL.');
  }

  url.searchParams.delete('sslmode');
  pool = new Pool({
    connectionString: url.toString(),
    ssl: { rejectUnauthorized: true },
    max: 10,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    query_timeout: 15_000,
    application_name: 'aysha-sahla-apology-note',
  });
  pool.on('error', () => {
    console.error('Unexpected idle PostgreSQL connection error.');
  });
  return pool;
}

async function migrateLegacyData(database: Pool): Promise<void> {
  const legacyTables = await database.query<{
    config_table: string | null;
    audio_uploads_table: string | null;
    audio_active_table: string | null;
    audio_chunks_table: string | null;
  }>(`
    SELECT
      to_regclass('public.surprise_config') AS config_table,
      to_regclass('public.surprise_audio_uploads') AS audio_uploads_table,
      to_regclass('public.surprise_audio_active') AS audio_active_table,
      to_regclass('public.surprise_audio_chunks') AS audio_chunks_table
  `);
  const tables = legacyTables.rows[0];
  if (!tables?.config_table && !tables?.audio_uploads_table) return;

  let legacyConfig: Partial<SurpriseConfig> | null = null;
  if (tables.config_table) {
    const result = await database.query<{ config: Partial<SurpriseConfig> | string }>(
      'SELECT config FROM surprise_config WHERE slot = 1',
    );
    const stored = result.rows[0]?.config;
    if (stored) {
      legacyConfig = typeof stored === 'string' ? JSON.parse(stored) : stored;
    }
  }

  let legacyAudio: {
    id: string;
    file_name: string;
    content_type: string;
    byte_size: string;
  } | null = null;
  let audioData: Buffer | null = null;
  if (
    tables.audio_uploads_table &&
    tables.audio_active_table &&
    tables.audio_chunks_table
  ) {
    const result = await database.query<{
      id: string;
      file_name: string;
      content_type: string;
      byte_size: string;
    }>(`
      SELECT uploads.id, uploads.file_name, uploads.content_type, uploads.byte_size
      FROM surprise_audio_active active
      JOIN surprise_audio_uploads uploads ON uploads.id = active.upload_id
      WHERE active.slot = 1
    `);
    legacyAudio = result.rows[0] ?? null;
    if (legacyAudio) {
      const chunks = await database.query<{ chunk_data: string }>(
        `SELECT chunk_data FROM surprise_audio_chunks
         WHERE upload_id = $1 ORDER BY chunk_index`,
        [legacyAudio.id],
      );
      audioData = Buffer.from(chunks.rows.map((row) => row.chunk_data).join(''), 'base64');
      if (audioData.length !== Number(legacyAudio.byte_size)) {
        throw new Error('Legacy audio data is incomplete; refusing to migrate it.');
      }
    }
  }

  if (!legacyConfig && !legacyAudio) return;

  const client: PoolClient = await database.connect();
  try {
    await client.query('BEGIN');
    if (legacyAudio && audioData) {
      await client.query(
        `INSERT INTO site_audio (id, filename, mime_type, audio_data, file_size)
         VALUES (1, $1, $2, $3, $4)
         ON CONFLICT (id) DO NOTHING`,
        [legacyAudio.file_name, legacyAudio.content_type, audioData, audioData.length],
      );
    }

    if (legacyConfig || legacyAudio) {
      const priorConfig = legacyConfig ?? {};
      const migrated = {
        ...DEFAULT_SURPRISE_CONFIG,
        ...priorConfig,
        senderName:
          priorConfig.senderName === 'Your truly sorry friend'
            ? DEFAULT_SURPRISE_CONFIG.senderName
            : priorConfig.senderName ?? DEFAULT_SURPRISE_CONFIG.senderName,
        audioDataUrl: legacyAudio
          ? '/api/audio'
          : priorConfig.audioDataUrl?.startsWith('/api/audio')
            ? null
            : priorConfig.audioDataUrl ?? null,
        audioFileName: legacyAudio?.file_name ?? null,
      };
      await client.query(
        `INSERT INTO site_config (id, config)
         VALUES (1, $1::jsonb)
         ON CONFLICT (id) DO NOTHING`,
        [JSON.stringify(migrated)],
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function ensureSchema(): Promise<Pool> {
  const database = getPool();
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await database.query(`
        CREATE TABLE IF NOT EXISTS site_config (
          id smallint PRIMARY KEY CHECK (id = 1),
          config jsonb NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        )
      `);
      await database.query(`
        CREATE TABLE IF NOT EXISTS site_audio (
          id smallint PRIMARY KEY CHECK (id = 1),
          filename text NOT NULL,
          mime_type text NOT NULL,
          audio_data bytea NOT NULL,
          file_size bigint NOT NULL CHECK (file_size > 0),
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        )
      `);
      await migrateLegacyData(database);
    })();
  }

  try {
    await schemaPromise;
  } catch (error) {
    schemaPromise = null;
    throw error;
  }
  return database;
}

export async function closePool(): Promise<void> {
  if (!pool) return;
  const currentPool = pool;
  pool = null;
  schemaPromise = null;
  await currentPool.end();
}
