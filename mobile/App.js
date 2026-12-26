import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, FlatList, Platform, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useFonts, Literata_600SemiBold, Literata_700Bold } from '@expo-google-fonts/literata';
import {
  PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { api, setToken, setOnExpired, readerUrl, uploadPdf, coverUrl } from './src/api';
import { cleanTitle, progressOf } from './src/format';
import { info, confirm } from './src/dialog';
import { THEMES, ThemeContext, WIDE, useStyles, useTheme } from './src/theme';
import LoginScreen from './src/LoginScreen';
import BookCard from './src/BookCard';
import BookForm from './src/BookForm';
import Shell from './src/Shell';
import Cover from './src/Cover';
import ProgressLine from './src/ProgressLine';
import PopupMenu from './src/PopupMenu';
import Settings from './src/Settings';
import PdfFrame from './src/PdfFrame';
import Reader from './src/Reader';

const TITLES = {
  sedang: 'Sedang Dibaca', semua: 'Buku & Dokumen', favorit: 'Favorit', mau: 'Mau Dibaca',
  selesai: 'Sudah Dibaca', penulis: 'Penulis', sampah: 'Sampah', pengaturan: 'Pengaturan',
};
const EMPTY = {
  sedang: 'Belum ada buku yang sedang dibaca.\nTekan tombol + di atas untuk mengunggah PDF.',
  semua: 'Perpustakaan masih kosong.\nTekan tombol + di atas untuk mengunggah PDF.',
  favorit: 'Belum ada favorit.\nKetuk ikon hati di kartu buku.',
  mau: 'Belum ada buku di daftar "Mau Dibaca".\nKetuk ikon jam di kartu buku.',
  selesai: 'Belum ada buku yang selesai dibaca.',
  sampah: 'Sampah kosong.',
};
const SORTS = [['terakhir', 'Terakhir dibuka'], ['judul', 'Judul A-Z'], ['penulis', 'Penulis A-Z']];

const inSection = (b, section) =>
  section === 'semua' || section === 'penulis' ? true : section === 'favorit' ? b.favorit : b.status === section;

function Home({ user, onLogout, themeName, onTheme }) {
  const t = useTheme();
  const s = useStyles();
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  const contentWidth = Math.min(1200, width - (wide ? 244 : 60));
  const columns = Math.max(1, Math.floor(contentWidth / 370));

  const [books, setBooks] = useState([]);
  const [section, setSection] = useState('sedang');
  const [author, setAuthor] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('terakhir');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addMenu, setAddMenu] = useState(false);
  const [cardMenu, setCardMenu] = useState(null); // buku yang menunya sedang dibuka
  const [editing, setEditing] = useState(null); // null = form tertutup, {} = tambah manual
  const [reading, setReading] = useState(null);
  const [upload, setUpload] = useState(null); // { name, percent }
  const tried = useRef(new Set()); // buku yang sudah dicoba dibuatkan sampulnya

  const load = useCallback(async (silent) => {
    if (!silent) setLoading(true);
    try {
      setBooks(await api.list());
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  // Jalankan aksi ke server, lalu muat ulang daftar
  const run = async (action) => {
    try {
      await action();
      await load(true);
      return true;
    } catch (e) {
      info('Gagal', e.message);
      return false;
    }
  };

  // Tombol "kembali" Android menutup laman form / baca / daftar penulis
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (reading) closeReader();
      else if (editing) setEditing(null);
      else if (author) setAuthor(null);
      else return false;
      return true;
    });
    return () => sub.remove();
  });

  const saveForm = async (data) => {
    const ok = await run(() => (editing.id ? api.update(editing.id, data) : api.create(data)));
    if (ok) setEditing(null);
  };

  const pickPdf = async () => {
    if (upload) return;
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
      if (res.canceled) return;
      const asset = res.assets[0];
      setUpload({ name: asset.name, percent: 0 });
      await uploadPdf(asset, cleanTitle(asset.name), (percent) => setUpload({ name: asset.name, percent }));
      setUpload(null);
      setSection('sedang');
      setAuthor(null);
      setReading(null);
      setEditing(null);
      await load(true);
    } catch (e) {
      setUpload(null);
      info('Gagal mengunggah', e.message);
    }
  };

  const closeReader = useCallback(() => {
    setReading(null);
    load(true);
  }, [load]);
  // Halaman pembaca menyimpan progres saat ditutup; muat ulang sesaat setelahnya
  const wasReading = useRef(false);
  useEffect(() => {
    if (!reading && wasReading.current) setTimeout(() => load(true), 600);
    wasReading.current = Boolean(reading);
  }, [reading, load]);

  // Sampul otomatis: ambil dari halaman pertama PDF yang belum punya sampul
  const thumbFor = books.find((b) => b.berkas && !b.sampul && !b.dihapus && !tried.current.has(b.id));
  const finishThumb = useCallback((id) => {
    tried.current.add(id);
    load(true);
  }, [load]);
  useEffect(() => {
    if (!thumbFor) return undefined;
    const timer = setTimeout(() => finishThumb(thumbFor.id), 60000);
    return () => clearTimeout(timer);
  }, [thumbFor?.id, finishThumb]);

  // ---- data tampilan
  const active = books.filter((b) => !b.dihapus);
  const trashed = books.filter((b) => b.dihapus);
  const authors = Object.entries(
    active.reduce((acc, b) => (b.penulis ? { ...acc, [b.penulis]: (acc[b.penulis] || 0) + 1 } : acc), {})
  ).sort((a, b) => a[0].localeCompare(b[0]));

  const keyword = search.trim().toLowerCase();
  let shown = (section === 'sampah' ? trashed : active)
    .filter((b) => (author ? b.penulis === author : section === 'sampah' || inSection(b, section)))
    .filter((b) => `${b.judul} ${b.penulis}`.toLowerCase().includes(keyword));
  if (sort !== 'terakhir') {
    shown = [...shown].sort((a, b) => (a[sort] || '').localeCompare(b[sort] || ''));
  }

  const counts = {
    sedang: active.filter((b) => b.status === 'sedang').length,
    semua: active.length,
    favorit: active.filter((b) => b.favorit).length,
    mau: active.filter((b) => b.status === 'mau').length,
    selesai: active.filter((b) => b.status === 'selesai').length,
    penulis: authors.length,
    sampah: trashed.length,
  };

  const isBookList = section !== 'pengaturan' && (section !== 'penulis' || author);

  const leavePage = () => {
    setReading(null);
    setEditing(null);
  };

  const select = (key) => {
    if (key === 'keluar') return logout();
    leavePage();
    setSection(key);
    setAuthor(null);
    setSearch('');
  };

  // Mengetik di navbar dari laman mana pun akan membawa ke daftar buku
  const doSearch = (text) => {
    setSearch(text);
    if (!text) return;
    leavePage();
    if (section === 'pengaturan' || (section === 'penulis' && !author)) setSection('semua');
  };

  const logout = () =>
    confirm('Keluar?', 'Kamu akan keluar dari akun ini.', 'Keluar', async () => {
      await api.logout().catch(() => {});
      onLogout();
    });

  const toggleStatus = (b, target) => run(() => api.setStatus(b.id, b.status === target ? 'sedang' : target));
  const emptyTrash = () =>
    confirm('Kosongkan sampah?', `${trashed.length} buku akan dihapus permanen beserta filenya.`, 'Hapus semua', () =>
      run(async () => { for (const b of trashed) await api.removeForever(b.id); })
    );
  const deleteForever = (b) =>
    confirm('Hapus permanen?', `"${b.judul}" dan filenya akan dihapus selamanya.`, 'Hapus', () => run(() => api.removeForever(b.id)));

  const cardMenuItems = cardMenu
    ? [
        ...(cardMenu.berkas ? [{ label: 'Baca', icon: 'book-open-variant', onPress: () => setReading(cardMenu) }] : []),
        { label: 'Edit detail', icon: 'pencil-outline', onPress: () => setEditing(cardMenu) },
        { label: 'Pindahkan ke Sampah', icon: 'delete-outline', danger: true, onPress: () => run(() => api.remove(cardMenu.id)) },
      ]
    : [];

  // ---- laman daftar buku
  const resume = section === 'sedang' && !keyword
    ? shown.find((b) => b.berkas && b.halaman > 0)
    : null;

  const header = (
    <View>
      <View style={s.pageHead}>
        {author && (
          <Pressable style={s.btnLight} onPress={() => setAuthor(null)}>
            <MaterialCommunityIcons name="arrow-left" size={18} color={t.text} />
            <Text style={s.btnLightText}>Penulis</Text>
          </Pressable>
        )}
        <View style={{ flex: 1, minWidth: 180 }}>
          <Text style={s.pageTitle}>{keyword ? 'Hasil pencarian' : author || TITLES[section]}</Text>
          <Text style={s.pageSub}>{shown.length} buku</Text>
        </View>
        {section === 'sampah' && trashed.length > 0 && (
          <Pressable style={s.btnLight} onPress={emptyTrash}>
            <Text style={[s.btnLightText, { color: t.danger }]}>Kosongkan sampah</Text>
          </Pressable>
        )}
      </View>

      {resume && (
        <View style={[s.hero, !wide && { gap: 12, padding: 12 }]}>
          <Cover uri={resume.sampul ? coverUrl(resume.sampul) : null} judul={resume.judul}
            width={wide ? 110 : 68} height={wide ? 162 : 100} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={s.heroTitle} numberOfLines={2}>{resume.judul}</Text>
            <Text style={s.heroSub}>Halaman {resume.halaman} dari {resume.total_halaman}</Text>
            <ProgressLine percent={progressOf(resume)} />
            <Pressable style={[s.btnPrimary, { marginTop: 14, alignSelf: 'flex-start' }]} onPress={() => setReading(resume)}>
              <Text style={s.btnPrimaryText}>Lanjutkan membaca</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={s.chips}>
        {SORTS.map(([key, label]) => (
          <Pressable key={key} onPress={() => setSort(key)} style={[s.chip, sort === key && s.chipActive]}>
            <Text style={[s.chipText, sort === key && s.chipTextActive]}>{label}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => load()} style={s.chip} accessibilityLabel="Segarkan">
          <MaterialCommunityIcons name="refresh" size={17} color={t.muted} />
        </Pressable>
      </View>
    </View>
  );

  const emptyBox = (icon, message) => (
    <View style={s.empty}>
      <MaterialCommunityIcons name={icon} size={52} color={t.accent} />
      <Text style={s.emptyText}>{message}</Text>
    </View>
  );

  let page;
  if (reading) {
    page = <Reader book={reading} themeName={themeName} onClose={closeReader} />;
  } else if (editing) {
    page = <BookForm key={editing.id || 'baru'} book={editing} onSave={saveForm} onClose={() => setEditing(null)} />;
  } else if (section === 'pengaturan') {
    page = <Settings themeName={themeName} onTheme={onTheme} user={user} onLogout={logout} />;
  } else if (!isBookList) {
    page = (
      <FlatList
        data={authors}
        keyExtractor={(item) => item[0]}
        contentContainerStyle={[s.page, s.pageNarrow]}
        ListHeaderComponent={<View style={s.pageHead}><Text style={s.pageTitle}>Penulis</Text></View>}
        ListEmptyComponent={emptyBox('feather', 'Belum ada penulis. Isi nama penulis lewat "Edit detail".')}
        renderItem={({ item: [name, total] }) => (
          <Pressable style={s.row} onPress={() => setAuthor(name)}>
            <MaterialCommunityIcons name="account-circle-outline" size={30} color={t.accent} />
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle}>{name}</Text>
              <Text style={s.rowSub}>{total} buku</Text>
            </View>
          </Pressable>
        )}
      />
    );
  } else if (loading && books.length === 0) {
    page = <ActivityIndicator size="large" color={t.accent} style={{ marginTop: 50 }} />;
  } else {
    page = (
      <FlatList
        key={columns}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { gap: 12 } : undefined}
        data={shown}
        keyExtractor={(item) => String(item.id)}
        refreshing={loading}
        onRefresh={() => load()}
        contentContainerStyle={[s.page, !wide && { padding: 10 }]}
        ListHeaderComponent={header}
        ListEmptyComponent={emptyBox('bookshelf', keyword ? 'Tidak ada buku yang cocok.' : EMPTY[section] || 'Tidak ada buku.')}
        renderItem={({ item }) => (
          <View style={{ flex: 1, maxWidth: columns > 1 ? `${100 / columns}%` : '100%' }}>
            <BookCard
              book={item}
              compact={!wide}
              trash={section === 'sampah'}
              onOpen={() => (item.berkas ? setReading(item) : setEditing(item))}
              onFavorite={() => run(() => api.setFavorite(item.id, !item.favorit))}
              onToRead={() => toggleStatus(item, 'mau')}
              onHaveRead={() => toggleStatus(item, 'selesai')}
              onMore={() => setCardMenu(item)}
              onRestore={() => run(() => api.restore(item.id))}
              onDeleteForever={() => deleteForever(item)}
            />
          </View>
        )}
      />
    );
  }

  return (
    <Shell user={user} section={section} onSelect={select} counts={counts}
      search={search} onSearch={doSearch} onAdd={() => setAddMenu(true)} themeName={themeName} onTheme={onTheme}>
      {upload && (
        <View style={s.banner}>
          <Text style={s.bannerText} numberOfLines={1}>Mengunggah {upload.name} ... {upload.percent}%</Text>
          <View style={s.bannerTrack}><View style={[s.bannerFill, { width: `${upload.percent}%` }]} /></View>
        </View>
      )}
      {error ? (
        <Pressable style={s.errorBox} onPress={() => load()}>
          <Text style={s.errorText}>{error}</Text>
          <Text style={s.errorText}>Ketuk untuk coba lagi.</Text>
        </Pressable>
      ) : null}

      {page}

      <PopupMenu
        visible={addMenu} onClose={() => setAddMenu(false)} title="Tambah buku"
        items={[
          { label: 'Unggah file PDF', icon: 'upload-outline', onPress: pickPdf },
          { label: 'Tambah manual (tanpa PDF)', icon: 'pencil-outline', onPress: () => { setReading(null); setEditing({}); } },
        ]}
      />
      <PopupMenu
        visible={Boolean(cardMenu)} onClose={() => setCardMenu(null)}
        title={cardMenu?.judul} subtitle={cardMenu?.penulis} items={cardMenuItems}
      />

      {thumbFor && !reading && (
        <View style={{ position: 'absolute', width: 40, height: 40, opacity: 0.01 }} pointerEvents="none">
          <PdfFrame
            key={thumbFor.id}
            uri={readerUrl(thumbFor, 'thumb')}
            style={{ width: 40, height: 40 }}
            onMessage={(m) => {
              if (m.type === 'thumb-done' || m.type === 'thumb-error') finishThumb(thumbFor.id);
            }}
          />
        </View>
      )}
    </Shell>
  );
}

function loadTheme() {
  try {
    return Platform.OS === 'web' && window.localStorage.getItem('tema') === 'gelap' ? 'gelap' : 'terang';
  } catch {
    return 'terang';
  }
}

export default function App() {
  const [themeName, setThemeName] = useState(loadTheme);
  const [user, setUser] = useState('');
  const [fontsReady, fontError] = useFonts({
    Literata_600SemiBold, Literata_700Bold,
    PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold,
  });

  const chooseTheme = (name) => {
    setThemeName(name);
    try { if (Platform.OS === 'web') window.localStorage.setItem('tema', name); } catch {}
  };
  const logout = useCallback(() => { setToken(''); setUser(''); }, []);
  useEffect(() => { setOnExpired(logout); }, [logout]);

  if (!fontsReady && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={THEMES[themeName]}>
        <View style={{ flex: 1, backgroundColor: THEMES[themeName].frame }}>
          <StatusBar style="light" />
          {user ? (
            <Home user={user} onLogout={logout} themeName={themeName} onTheme={chooseTheme} />
          ) : (
            <Shell themeName={themeName} onTheme={chooseTheme}>
              <LoginScreen onLogin={(session) => { setToken(session.token); setUser(session.username); }} />
            </Shell>
          )}
        </View>
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}
