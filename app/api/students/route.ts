import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import { Student } from '@/lib/db/models';

export async function GET() {
  try {
    await connectDB();
    const students = await Student.find({ isActive: true }).sort({ createdAt: -1 });
    return NextResponse.json(students);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const data = await req.json();
    const student = await Student.create(data);
    return NextResponse.json(student);
  } catch {
    return NextResponse.json(
      { error: 'শিক্ষার্থী যোগ করা যায়নি' },
      { status: 500 }
    );
  }
}