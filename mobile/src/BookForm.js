import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { coverUrl } from './api';
import Cover from './Cover';
import StatusPicker from './StatusPicker';
import { info } from './dialog';
import { formatSize } from './format';
import { useStyles, useTheme } from './theme';

// Di browser, kecilkan gambar dulu supaya upload cepat
function shrinkWeb(src) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => reject(new Error('Gambar tidak bisa dibaca.'));
    img.src = src;
  });
}

async function pickImage() {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [2, 3],
    quality: 0.6,
    base64: true,
  });
  if (res.canceled) return null;
  const asset = res.assets[0];
  if (Platform.OS === 'web') {
    const data = await shrinkWeb(asset.uri);
    return { uri: data, data };
  }
  return { uri: asset.uri, data: `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}` };
}

export default function BookForm({ book, onSave, onClose }) {
  const s = useStyles();
  const t = useTheme();
  const [judul, setJudul] = useState(book.judul || '');
  const [penulis, setPenulis] = useState(book.penulis || '');
  const [tahun, setTahun] = useState(book.tahun ? String(book.tahun) : '');
  const [status, setStatus] = useState(book.status || 'sedang');
  const [preview, setPreview] = useState(book.sampul ? coverUrl(book.sampul) : null);
  const [gambar, setGambar] = useState(null); // gambar baru (data URL), null = tidak berubah
  const [saving, setSaving] = useState(false);

  const choose = async () => {
    try {
      const picked = await pickImage();
      if (picked) {
        setPreview(picked.uri);
        setGambar(picked.data);
      }
    } catch (e) {
      info('Gagal', e.message);
    }
  };

  const removeCover = () => {
    setPreview(null);
    setGambar(null);
  };

  const submit = async () => {
    if (!judul.trim()) {
      return info('Belum lengkap', 'Judul wajib diisi.');
    }
    setSaving(true);
    await onSave({
      judul: judul.trim(),
      penulis: penulis.trim(),
      tahun: tahun.trim(),
      status,
      gambar: gambar || undefined,
      hapusSampul: !preview && !!book.sampul,
    });
    setSaving(false);
  };

  const field = (label, value, onChange, extra) => (
    <>
      <Text style={s.label}>{label}</Text>
      <TextInput
        style={s.input}
        value={value}
        onChangeText={onChange}
        placeholderTextColor={t.muted}
        {...extra}
      />
    </>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page, s.pageNarrow]}>
        <View style={s.pageHead}>
          <Text style={s.pageTitle}>{book.id ? 'Edit buku' : 'Tambah buku'}</Text>
        </View>
        <View style={s.panel}>

            <View style={{ flexDirection: 'row', gap: 14, marginTop: 14 }}>
              <Cover uri={preview} judul={judul} width={80} height={116} />
              <View style={{ flex: 1, justifyContent: 'center', gap: 8 }}>
                <Pressable style={s.btnLight} onPress={choose}>
                  <Text style={s.btnLightText}>{preview ? 'Ganti Sampul' : 'Pilih Sampul'}</Text>
                </Pressable>
                {preview ? (
                  <Pressable onPress={removeCover}>
                    <Text style={[s.link, { color: t.danger, textAlign: 'center' }]}>Hapus sampul</Text>
                  </Pressable>
                ) : (
                  <Text style={[s.meta, { textAlign: 'center' }]}>JPG / PNG, boleh kosong</Text>
                )}
              </View>
            </View>

            {book.berkas ? (
              <Text style={[s.meta, { marginTop: 12 }]}>File PDF terlampir · {formatSize(book.ukuran)}</Text>
            ) : null}
            {field('Judul', judul, setJudul, { placeholder: 'Laskar Pelangi', maxLength: 150 })}
            {field('Penulis (boleh kosong)', penulis, setPenulis, { placeholder: 'Andrea Hirata', maxLength: 100 })}
            {field('Tahun terbit (boleh kosong)', tahun, setTahun, {
              placeholder: '2005',
              keyboardType: 'number-pad',
              maxLength: 4,
            })}

            <Text style={s.label}>Status baca</Text>
            <StatusPicker value={status} onChange={setStatus} />

            <View style={s.actions}>
              <Pressable style={s.btnLight} onPress={onClose}>
                <Text style={s.btnLightText}>Batal</Text>
              </Pressable>
              <Pressable style={[s.btnPrimary, saving && { opacity: 0.6 }]} onPress={submit} disabled={saving}>
                <Text style={s.btnPrimaryText}>{saving ? 'Menyimpan...' : 'Simpan'}</Text>
              </Pressable>
            </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
