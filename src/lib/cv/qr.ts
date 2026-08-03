import QRCode from 'qrcode';

export function generateQrDataUri(): Promise<string> {
  return QRCode.toDataURL('https://jonni-ai.com', {
    // Con margin 0 el QR no tiene zona de silencio y en papel queda al filo de
    // no escanearse. 2 módulos es el mínimo que aguanta una impresión normal.
    margin: 2,
    color: { dark: '#1c1a17', light: '#00000000' },
  });
}
