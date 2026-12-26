import { useEffect } from 'react';

// Versi browser: halaman pembaca ditampilkan di iframe
export default function PdfFrame({ uri, onMessage, style }) {
  useEffect(() => {
    const origin = new URL(uri).origin;
    const handler = (e) => {
      if (e.origin === origin && e.data && e.data.type) onMessage(e.data);
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [uri, onMessage]);

  return <iframe src={uri} title="PDF" style={{ border: 0, width: '100%', height: '100%', ...style }} />;
}
