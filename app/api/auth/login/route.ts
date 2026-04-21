import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (
      email === process.env.TEACHER_EMAIL &&
      password === process.env.TEACHER_PASSWORD
    ) {
      return NextResponse.json({
        token: 'teacher-token-2024',
        role: 'teacher',
      });
    }

    if (
      email === process.env.DEV_EMAIL &&
      password === process.env.DEV_PASSWORD
    ) {
      return NextResponse.json({
        token: 'dev-token-2024',
        role: 'developer',
      });
    }

    return NextResponse.json(
      { error: 'ভুল ইমেইল বা পাসওয়ার্ড' },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: 'সার্ভার সমস্যা হয়েছে' },
      { status: 500 }
    );
  }
}