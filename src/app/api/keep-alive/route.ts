import { NextResponse } from 'next/server';
import { supabase } from '@/src/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { count, error } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true });

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message, timestamp: new Date().toISOString() },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    products_count: count ?? 0,
    timestamp: new Date().toISOString(),
  });
}