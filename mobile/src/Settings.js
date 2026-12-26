import { Pressable, ScrollView, Text, View } from 'react-native';
import { API_URL } from './api';
import { useStyles } from './theme';

export default function Settings({ themeName, onTheme, user, onLogout }) {
  const s = useStyles();
  return (
    <ScrollView contentContainerStyle={[s.page, s.pageNarrow]}>
      <View style={s.pageHead}><Text style={s.pageTitle}>Pengaturan</Text></View>
      <View style={s.panel}>
        <Text style={s.rowTitle}>Tema</Text>
        <View style={[s.segments, { marginTop: 12 }]}>
          {[['terang', 'Terang'], ['gelap', 'Gelap']].map(([key, label]) => (
            <Pressable key={key} onPress={() => onTheme(key)} style={[s.segment, themeName === key && s.segmentActive]}>
              <Text style={[s.segmentText, themeName === key && s.segmentTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={s.panel}>
        <Text style={s.rowTitle}>Akun</Text>
        <Text style={s.rowSub}>Masuk sebagai {user}</Text>
        <Pressable style={[s.btnLight, { marginTop: 12, alignSelf: 'flex-start' }]} onPress={onLogout}>
          <Text style={s.btnLightText}>Keluar</Text>
        </Pressable>
      </View>
      <View style={s.panel}>
        <Text style={s.rowTitle}>Server</Text>
        <Text style={s.rowSub}>{API_URL}</Text>
      </View>
      <View style={s.panel}>
        <Text style={s.rowTitle}>Tentang</Text>
        <Text style={s.rowSub}>Book Station 1.0, perpustakaan PDF pribadi dengan pembaca bawaan.</Text>
      </View>
    </ScrollView>
  );
}
