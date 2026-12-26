import { useCallback } from 'react';
import { readerUrl } from './api';
import PdfFrame from './PdfFrame';

// Laman baca: tampil di dalam kerangka, navbar & sidebar tetap ada
export default function Reader({ book, themeName, onClose }) {
  const onMessage = useCallback((m) => { if (m.type === 'close') onClose(); }, [onClose]);
  return <PdfFrame key={book.id} uri={readerUrl(book, 'read', themeName)} onMessage={onMessage} style={{ flex: 1 }} />;
}
