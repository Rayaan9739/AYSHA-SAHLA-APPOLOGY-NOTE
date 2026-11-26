import 'dotenv/config';
import { createServer } from 'node:http';
import path from 'node:path';
import express, {
  type ErrorRequestHandler,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import multer from 'multer';
import { DEFAULT_SURPRISE_CONFIG, type SurpriseConfig } from '../src/config/surpriseConfig';
import { closePool, DatabaseUnavailableError, ensureSchema, getPool } from './db';

const app = express();
const port = Number(process.env.PORT || 3001);
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const allowedAudioTypes: Record<string, Set<string>> = {
  '.mp3': new Set(['audio/mpeg', 'audio/mp3']),
  '.wav': new Set(['audio/wav', 'audio/x-wav', 'audio/wave', 'audio/vnd.wave']),
  '.m4a': new Set(['audio/mp4', 'audio/x-m4a', 'audio/m4a']),
  '.webm': new Set(['audio/webm']),
  '.ogg': new Set(['audio/ogg', 'audio/opus']),
  '.aac': new Set(['audio/aac', 'audio/x-aac']),
};

class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

function getAllowedOrigins(): Set<string> {
  const configured = process.env.CORS_ORIGINS?.split(',').map((origin) => origin.trim()).filter(Boolean);
  if (configured?.length) return new Set(configured);
  if (process.env.NODE_ENV === 'production') return new Set();
  return new Set(['http://localhost:3000', 'http://127.0.0.1:3000']);
}

app.use((request, response, next) => {
  const origin = request.get('Origin');
  const allowedOrigins = getAllowedOrigins();
  response.vary('Origin');

  if (origin && !allowedOrigins.has(origin)) {
    response.status(403).json({ error: 'This origin is not allowed to access the API.' });
    return;
  }
  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');
    response.setHeader('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Range, Content-Length');
  }
  if (request.method === 'OPTIONS') {
    response.status(204).end();
    return;
  }
  next();
});

app.use(express.json({ limit: '100kb', strict: true }));

app.get('/api/health', async (_request, response, next) => {
  try {
    const database = await ensureSchema();
    await database.query('SELECT 1');
    response.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

app.get('/api/config', async (_request, response, next) => {
  try {
    const database = await ensureSchema();
    const result = await database.query<{ config: SurpriseConfig }>(
      'SELECT config FROM site_config WHERE id = 1',
    );
    response.json({
      config: result.rows[0]?.config ?? DEFAULT_SURPRISE_CONFIG,
      hasSavedConfig: result.rowCount !== 0,
    });
  } catch (error) {
    next(error);
  }
});

function isValidConfig(value: unknown): value is SurpriseConfig {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const config = value as Record<string, unknown>;
  const stringFields: (keyof SurpriseConfig)[] = [
    'recipientName',
    'senderName',
    'welcomeSubtitle',
    'welcomeButtonText',
    'letterHeading',
    'letterSignOff',
    'funHeading',
    'punishmentText',
    'promiseText',
    'voiceHeading',
    'voiceTitle',
    'voiceSubtitle',
    'finalHeading',
  ];
  if (stringFields.some((field) => typeof config[field] !== 'string')) return false;
  if (
    !Array.isArray(config.letterParagraphs) ||
    !config.letterParagraphs.every((item) => typeof item === 'string') ||
    !Array.isArray(config.finalParagraphs) ||
    !config.finalParagraphs.every((item) => typeof item === 'string')
  ) {
    return false;
  }
  if (typeof config.audioFileName !== 'string' && config.audioFileName !== null) return false;
  if (typeof config.audioDataUrl !== 'string' && config.audioDataUrl !== null) return false;
  if (
    typeof config.audioDataUrl === 'string' &&
    !/^\/api\/audio(?:\?v=[0-9a-f-]{36})?$/i.test(config.audioDataUrl) &&
    (!config.audioDataUrl.startsWith('/') ||
      config.audioDataUrl.startsWith('//') ||
      config.audioDataUrl.includes('\\'))
  ) {
    return false;
  }
  return JSON.stringify(config).length <= 50_000;
}

app.put('/api/config', async (request, response, next) => {
  try {
    const config = request.body?.config;
    if (!isValidConfig(config)) {
      throw new HttpError(400, 'Invalid surprise configuration.');
    }

    const database = await ensureSchema();
    const client = await database.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO site_config (id, config, updated_at)
         VALUES (1, $1::jsonb, now())
         ON CONFLICT (id) DO UPDATE
         SET config = EXCLUDED.config, updated_at = now()`,
        [JSON.stringify(config)],
      );
      if (config.audioDataUrl === null) {
        await client.query('DELETE FROM site_audio WHERE id = 1');
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    response.json({ config });
  } catch (error) {
    next(error);
  }
});

const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AUDIO_BYTES, files: 1, fields: 0, parts: 1 },
  fileFilter: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const acceptedTypes = allowedAudioTypes[extension];
    if (!acceptedTypes || !acceptedTypes.has(file.mimetype.toLowerCase())) {
      callback(new HttpError(415, 'Upload an MP3, WAV, or M4A audio file.'));
      return;
    }
    callback(null, true);
  },
});

function cleanFileName(fileName: string): string {
  const cleaned = path.basename(fileName).replace(/[\u0000-\u001f\u007f]/g, '_').slice(0, 255);
  return cleaned || 'audio-recording';
}

app.get('/api/audio', async (request, response, next) => {
  try {
    const database = await ensureSchema();
    const result = await database.query<{
      filename: string;
      mime_type: string;
      audio_data: Buffer;
      file_size: string;
    }>('SELECT filename, mime_type, audio_data, file_size FROM site_audio WHERE id = 1');
    const audio = result.rows[0];
    if (!audio) {
      throw new HttpError(404, 'No shared audio is set.');
    }

    const bytes = audio.audio_data;
    const range = request.get('Range');
    response.setHeader('Content-Type', audio.mime_type);
    response.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(audio.filename)}`);
    response.setHeader('Accept-Ranges', 'bytes');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'no-store');

    if (!range) {
      response.setHeader('Content-Length', bytes.length);
      response.status(200).send(bytes);
      return;
    }

    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match || (!match[1] && !match[2])) {
      response.setHeader('Content-Range', `bytes */${bytes.length}`);
      response.status(416).end();
      return;
    }
    const suffixLength = match[1] ? null : Number(match[2]);
    const start = match[1] ? Number(match[1]) : Math.max(0, bytes.length - (suffixLength ?? 0));
    const end = match[2] && match[1] ? Math.min(Number(match[2]), bytes.length - 1) : bytes.length - 1;
    if (start >= bytes.length || start > end) {
      response.setHeader('Content-Range', `bytes */${bytes.length}`);
      response.status(416).end();
      return;
    }

    const partial = bytes.subarray(start, end + 1);
    response.status(206);
    response.setHeader('Content-Range', `bytes ${start}-${end}/${bytes.length}`);
    response.setHeader('Content-Length', partial.length);
    response.send(partial);
  } catch (error) {
    next(error);
  }
});

app.post('/api/audio', audioUpload.single('audio'), async (request, response, next) => {
  try {
    const file = request.file;
    if (!file) throw new HttpError(400, 'Choose an audio file to upload.');
    if (file.size === 0) throw new HttpError(400, 'The audio file is empty.');

    const database = await ensureSchema();
    const client = await database.connect();
    const fileName = cleanFileName(file.originalname);
    const config = {
      ...DEFAULT_SURPRISE_CONFIG,
      audioDataUrl: '/api/audio',
      audioFileName: fileName,
    };
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO site_audio (id, filename, mime_type, audio_data, file_size, updated_at)
         VALUES (1, $1, $2, $3, $4, now())
         ON CONFLICT (id) DO UPDATE
         SET filename = EXCLUDED.filename, mime_type = EXCLUDED.mime_type,
             audio_data = EXCLUDED.audio_data, file_size = EXCLUDED.file_size,
             updated_at = now()`,
        [fileName, file.mimetype, file.buffer, file.size],
      );
      await client.query(
        `INSERT INTO site_config (id, config)
         VALUES (1, $1::jsonb)
         ON CONFLICT (id) DO UPDATE
         SET config = jsonb_set(
           jsonb_set(site_config.config, '{audioDataUrl}', '"/api/audio"'::jsonb),
           '{audioFileName}', to_jsonb($2::text)
         ), updated_at = now()`,
        [JSON.stringify(config), fileName],
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    response.status(201).json({ fileName, audioUrl: '/api/audio' });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/audio', async (_request, response, next) => {
  try {
    const database = await ensureSchema();
    const client = await database.connect();
    try {
      await client.query('BEGIN');
      const result = await client.query('DELETE FROM site_audio WHERE id = 1');
      await client.query(
        `INSERT INTO site_config (id, config)
         VALUES (1, $1::jsonb)
         ON CONFLICT (id) DO UPDATE
         SET config = jsonb_set(
           jsonb_set(site_config.config, '{audioDataUrl}', 'null'::jsonb),
           '{audioFileName}', 'null'::jsonb
         ), updated_at = now()`,
        [JSON.stringify(DEFAULT_SURPRISE_CONFIG)],
      );
      await client.query('COMMIT');
      response.json({ deleted: (result.rowCount ?? 0) > 0 });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    next(error);
  }
});

app.use((request, response) => {
  response.status(404).json({ error: `No API route for ${request.method} ${request.path}.` });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  if (error instanceof DatabaseUnavailableError) {
    response.status(503).json({ error: error.message });
    return;
  }
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: error.message });
    return;
  }
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    response.status(tooLarge ? 413 : 400).json({
      error: tooLarge ? 'Audio files must be 10 MB or smaller.' : 'The audio upload could not be processed.',
    });
    return;
  }
  if (error instanceof SyntaxError && 'body' in error) {
    response.status(400).json({ error: 'Request body must contain valid JSON.' });
    return;
  }
  if (
    error &&
    typeof error === 'object' &&
    'type' in error &&
    error.type === 'entity.too.large'
  ) {
    response.status(413).json({ error: 'The request body is too large.' });
    return;
  }
  const databaseErrorCode =
    error && typeof error === 'object' && 'code' in error
      ? String(error.code)
      : '';
  if (
    databaseErrorCode.startsWith('08') ||
    databaseErrorCode.startsWith('28') ||
    databaseErrorCode.startsWith('3D') ||
    databaseErrorCode === '57P03' ||
    ['ECONNREFUSED', 'ECONNRESET', 'ENOTFOUND', 'ETIMEDOUT'].includes(databaseErrorCode)
  ) {
    console.error('PostgreSQL connection failed.', databaseErrorCode);
    response.status(503).json({ error: 'The database is unavailable. Check the backend connection settings.' });
    return;
  }
  console.error('API request failed.', error instanceof Error ? error.message : 'Unknown error.');
  response.status(500).json({ error: 'The API could not complete this request.' });
};
app.use(errorHandler);

const server = createServer(app);
server.listen(port, () => {
  console.log(`API server listening on port ${port}.`);
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not configured; database routes will return 503.');
  } else {
    void ensureSchema().catch((error: unknown) => {
      console.error(
        'Database initialization failed.',
        error instanceof Error ? error.message : 'Unknown database error.',
      );
    });
  }
});

const shutdown = () => {
  server.close(() => {
    void closePool().finally(() => process.exit(0));
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
