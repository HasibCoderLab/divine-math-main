import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import { Batch } from '@/lib/db/models';

export async function GET() {
  try {
    await connectDB();
    const batches = await Batch.find({ isActive: true }).sort({ createdAt: -1 });
    return NextResponse.json(batches);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const data = await req.json();
    const batch = await Batch.create(data);
    return NextResponse.json(batch);
  } catch {
    return NextResponse.json(
      { error: 'ব্যাচ তৈরি করা যায়নি' },
      { status: 500 }
    );
  }
}