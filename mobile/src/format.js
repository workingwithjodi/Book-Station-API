export function formatSize(bytes) {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(mb >= 10 ? 0 : 1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// "Atomic_Habits-final.pdf" -> "Atomic Habits-final"
export function cleanTitle(filename = '') {
  return filename.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Tanpa judul';
}

export const progressOf = (book) =>
  book.total_halaman ? Math.min(100, Math.round((book.halaman / book.total_halaman) * 100)) : 0;
