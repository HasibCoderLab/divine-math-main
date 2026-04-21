import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import { Student } from '@/lib/db/models';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const data = await req.json();
    const updated = await Student.findByIdAndUpdate(id, data, { new: true });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'আপডেট ব্যর্থ' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    await Student.findByIdAndUpdate(id, { isActive: false });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'মুছতে ব্যর্থ' }, { status: 500 });
  }
}