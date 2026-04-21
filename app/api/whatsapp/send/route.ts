import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { phone, message } = await req.json();
    const { getWhatsAppClient } = await import('@/lib/whatsapp/client');
    const client = await getWhatsAppClient();

    if (!client.isConnected) {
      return NextResponse.json(
        { error: 'WhatsApp সংযুক্ত নয়' },
        { status: 400 }
      );
    }

    let number = phone.replace(/\D/g, '');
    if (number.startsWith('0')) number = '88' + number;
    if (!number.startsWith('88')) number = '88' + number;

    await client.sock.sendMessage(`${number}@s.whatsapp.net`, {
      text: message,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'মেসেজ পাঠানো ব্যর্থ' },
      { status: 500 }
    );
  }
}