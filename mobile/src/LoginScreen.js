import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { api } from './api';
import { useStyles, useTheme } from './theme';

export default function LoginScreen({ onLogin }) {
  const s = useStyles();
  const t = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [daftar, setDaftar] = useState(false); // false = masuk, true = buat akun

  const switchMode = () => {
    setDaftar(!daftar);
    setPassword('');
    setError('');
  };

  const submit = async () => {
    if (!username.trim() || !password) return setError('Email dan password wajib diisi.');
    if (daftar && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username.trim())) return setError('Username harus berupa email, contoh: nama@email.com');
    if (daftar && password.length < 5) return setError('Password minimal 5 karakter.');
    setBusy(true);
    setError('');
    try {
      onLogin(await (daftar ? api.register : api.login)(username.trim(), password));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
        <View style={[s.panel, { width: '100%', maxWidth: 400, padding: 24 }]}>
          <Text style={s.pageTitle}>{daftar ? 'Daftar' : 'Masuk'}</Text>
          <Text style={s.pageSub}>{daftar ? 'Buat akun dengan email dan password.' : 'Buka rak bukumu dan lanjutkan membaca.'}</Text>

          <Text style={s.label}>Email</Text>
          <TextInput style={s.input} value={username} onChangeText={setUsername}
            autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="nama@email.com" placeholderTextColor={t.muted} />

          <Text style={s.label}>Password</Text>
          <TextInput style={s.input} value={password} onChangeText={setPassword} onSubmitEditing={submit}
            secureTextEntry placeholder={daftar ? 'Minimal 5 karakter' : 'Password'} placeholderTextColor={t.muted} />

          {error ? <Text style={[s.errorText, { color: t.danger, marginTop: 12 }]}>{error}</Text> : null}

          <Pressable style={[s.btnPrimary, { marginTop: 22, minHeight: 48 }, busy && { opacity: 0.6 }]} onPress={submit} disabled={busy}>
            <Text style={s.btnPrimaryText}>{busy ? 'Memproses...' : daftar ? 'Daftar' : 'Masuk'}</Text>
          </Pressable>
          <Pressable onPress={switchMode} disabled={busy} style={{ marginTop: 16, alignItems: 'center' }}>
            <Text style={s.link}>{daftar ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}</Text>
          </Pressable>
          {!daftar && <Text style={[s.meta, { textAlign: 'center', marginTop: 12 }]}>Akun dummy: admin / 12345</Text>}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
