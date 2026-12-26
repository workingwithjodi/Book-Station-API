import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Alamat API otomatis memakai IP laptop yang menjalankan "npx expo start".
// Kalau tidak nyambung, isi manual, contoh: 'http://192.168.1.10:3000'
const MANUAL_URL = '';

const host =
  Platform.OS === 'web' ? window.location.hostname : Constants.expoConfig?.hostUri?.split(':')[0];
export const API_URL = MANUAL_URL || `http://${host || '10.0.2.2'}:3000`;
export const coverUrl = (name) => `${API_URL}/uploads/${name}`;

let token = '';
let onExpired = () => {};
export const setToken = (value) => { token = value; };
export const setOnExpired = (fn) => { onExpired = fn; };

// Alamat halaman pembaca PDF (dilayani oleh API). mode 'thumb' = buat sampul otomatis.
export const readerUrl = (book, mode = 'read', theme = 'terang') =>
  `${API_URL}/reader/reader.html?` +
  new URLSearchParams({
    id: String(book.id),
    t: token,
    file: book.berkas,
    page: String(book.halaman || 1),
    title: book.judul,
    mode,
    theme,
  }).toString();

// Upload file PDF (multipart) dengan persen progres
export function uploadPdf(asset, judul, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('judul', judul);
    form.append(
      'file',
      Platform.OS === 'web' ? asset.file : { uri: asset.uri, name: asset.name || 'buku.pdf', type: 'application/pdf' }
    );
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_URL}/books/upload`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.timeout = 30 * 60 * 1000;
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new Error(`Tidak bisa terhubung ke server (${API_URL}).`));
    xhr.ontimeout = () => reject(new Error('Upload terlalu lama, coba lagi.'));
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status === 401) onExpired();
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data.message || 'Upload gagal.'));
    };
    xhr.send(form);
  });
}

async function request(path, method = 'GET', body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    let res;
    try {
      res = await fetch(`${API_URL}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch {
      throw new Error(`Tidak bisa terhubung ke server (${API_URL}).`);
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== '/login' && path !== '/register') onExpired();
    if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan di server.');
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  login: (username, password) => request('/login', 'POST', { username, password }),
  register: (username, password) => request('/register', 'POST', { username, password }),
  logout: () => request('/logout', 'POST'),
  list: () => request('/books'),
  create: (book) => request('/books', 'POST', book),
  update: (id, book) => request(`/books/${id}`, 'PUT', book),
  setStatus: (id, status) => request(`/books/${id}/status`, 'PATCH', { status }),
  setFavorite: (id, favorit) => request(`/books/${id}/favorit`, 'PATCH', { favorit }),
  remove: (id) => request(`/books/${id}`, 'DELETE'), // pindah ke Sampah
  restore: (id) => request(`/books/${id}/pulihkan`, 'POST'),
  removeForever: (id) => request(`/books/${id}/permanen`, 'DELETE'),
};
