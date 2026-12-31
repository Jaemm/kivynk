import { NextResponse } from 'next/server';
import { db } from '../../lib/db';

export const revalidate = 300;

export async function GET() {
  try {
    const result = await db.query('SELECT slug, name, genre, agency, color_gradient, musicbrainz_id FROM artists ORDER BY name ASC');
    return NextResponse.json({ data: result.rows }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
  } catch {
    return NextResponse.json({ error: 'Unable to load artists.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const body = await request.json() as { slug?: string; name?: string; genre?: string; agency?: string; colorGradient?: string; musicbrainzId?: string };
    if (!body.slug || !body.name || !body.genre || !body.colorGradient) return NextResponse.json({ error: 'slug, name, genre, and colorGradient are required.' }, { status: 400 });
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.slug)) return NextResponse.json({ error: 'Slug must use lowercase letters, numbers, and hyphens.' }, { status: 400 });
    const agency = body.agency || 'Other';
    if (!['SM', 'YG', 'JYP', 'Other'].includes(agency)) return NextResponse.json({ error: 'agency must be SM, YG, JYP, or Other.' }, { status: 400 });
    const result = await db.query({ text: 'INSERT INTO artists (slug, name, genre, agency, color_gradient, musicbrainz_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING slug, name, genre, agency, color_gradient, musicbrainz_id', values: [body.slug, body.name, body.genre, agency, body.colorGradient, body.musicbrainzId || null] });
    return NextResponse.json({ data: result.rows[0] }, { status: 201 });
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'code' in error && error.code === '23505') return NextResponse.json({ error: 'Artist slug already exists.' }, { status: 409 });
    return NextResponse.json({ error: 'Unable to create artist.' }, { status: 500 });
  }
}
