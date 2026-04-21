import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { getWhatsAppClient } = await import('@/lib/whatsapp/client');
    const client = await getWhatsAppClient();
    return NextResponse.json({
      isConnected: client.isConnected,
      qrCodeUrl: client.qrCodeUrl,
    });
  } catch {
    return NextResponse.json({
      isConnected: false,
      qrCodeUrl: null,
    });
  }
}