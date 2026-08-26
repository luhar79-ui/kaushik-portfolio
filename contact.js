import { MongoClient } from 'mongodb';

let cachedClient = globalThis.__mongoClient;

async function getClient() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured.');
  }

  if (cachedClient) return cachedClient;

  const client = new MongoClient(process.env.MONGODB_URI, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
  });

  await client.connect();
  cachedClient = client;
  globalThis.__mongoClient = client;
  return client;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function cleanText(value, max) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, max);
}

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return json({ success: false, error: 'JSON body required.' }, 415);
    }

    const body = await request.json();
    const name = cleanText(body?.name, 80).replace(/\s+/g, ' ');
    const email = cleanText(body?.email, 254).toLowerCase();
    const message = cleanText(body?.message, 2000);

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!name || name.length < 2 || !emailOk || !message || message.length < 3) {
      return json({ success: false, error: 'Please provide a valid name, email, and message.' }, 400);
    }

    const client = await getClient();
    const db = client.db(process.env.MONGODB_DB || 'portfolio');
    const collection = db.collection('contacts');

    await collection.createIndex({ createdAt: -1 });
    await collection.insertOne({
      name,
      email,
      message,
      createdAt: new Date(),
      userAgent: (request.headers.get('user-agent') || '').slice(0, 300),
    });

    return json({ success: true });
  } catch (error) {
    console.error('Contact API error:', error);
    return json({ success: false, error: 'Unable to save your message right now.' }, 500);
  }
}

export function GET() {
  return json({ ok: true, service: 'contact-api' });
}
