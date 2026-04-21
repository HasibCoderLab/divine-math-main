import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
} from '@whiskeysockets/baileys';
import QRCode from 'qrcode';
import path from 'path';

let sock: any = null;
let qrCodeUrl: string | null = null;
let isConnected = false;

export async function getWhatsAppClient() {
  if (sock && isConnected) {
    return { sock, qrCodeUrl, isConnected };
  }

  const authFolder = path.join(process.cwd(), '.wa-auth');
  const { state, saveCreds } = await useMultiFileAuthState(authFolder);

  sock = makeWASocket({
    auth: state,
    printQRInTerminal: true,
  });

  sock.ev.on('connection.update', async (update: any) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      qrCodeUrl = await QRCode.toDataURL(qr);
      isConnected = false;
    }

    if (connection === 'close') {
      isConnected = false;
      const code = (lastDisconnect?.error as any)?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) {
        sock = null;
        setTimeout(() => getWhatsAppClient(), 3000);
      } else {
        sock = null;
        qrCodeUrl = null;
      }
    }

    if (connection === 'open') {
      isConnected = true;
      qrCodeUrl = null;
    }
  });

  sock.ev.on('creds.update', saveCreds);

  return { sock, qrCodeUrl, isConnected };
}