import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import { Attendance } from '@/lib/db/models';

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const batchId = searchParams.get('batchId');
    const date = searchParams.get('date');

    const query: Record<string, unknown> = {};
    if (batchId) query.batchId = batchId;
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const records = await Attendance.find(query);
    return NextResponse.json(records);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const { batchId, records, date, weekNumber, year } = await req.json();

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    await Attendance.deleteMany({
      batchId,
      date: { $gte: start, $lte: end },
    });

    if (records?.length > 0) {
      await Attendance.insertMany(
        records.map((r: { studentId: string; isPresent: boolean }) => ({
          batchId,
          studentId: r.studentId,
          date: new Date(date),
          weekNumber,
          year,
          isPresent: r.isPresent,
        }))
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'উপস্থিতি সংরক্ষণ ব্যর্থ' },
      { status: 500 }
    );
  }
}