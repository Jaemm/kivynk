import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';

export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) return NextResponse.json({ error: 'Admin API is not configured.' }, { status: 503 });
  if (request.headers.get('x-admin-key') !== configuredKey) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const { slug } = await params;
  try {
    const body = await request.json() as { name?: string; genre?: string; agency?: string; colorGradient?: string; musicbrainzId?: string };
    if (!body.name || !body.genre || !body.colorGradient) return NextResponse.json({ error: 'name, genre, and colorGradient are required.' }, { status: 400 });
    const agency = body.agency || 'Other';
    if (!['SM', 'YG', 'JYP', 'Other'].includes(agency)) return NextResponse.json({ error: 'agency must be SM, YG, JYP, or Other.' }, { status: 400 });
    const result = await db.query({ text: 'UPDATE artists SET name = $2, genre = $3, agency = $4, color_gradient = $5, musicbrainz_id = $6, updated_at = NOW() WHERE slug = $1 RETURNING slug, name, genre, agency, color_gradient, musicbrainz_id', values: [slug, body.name, body.genre, agency, body.colorGradient, body.musicbrainzId || null] });
    if (!result.rowCount) return NextResponse.json({ error: 'Artist not found.' }, { status: 404 });
    return NextResponse.json({ data: result.rows[0] });
  } catch {
    return NextResponse.json({ error: 'Unable to update artist.' }, { status: 500 });
  }
}
