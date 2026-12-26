import { Pressable, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Icon from './Icon';
import { useStyles, useTheme } from './theme';

export default function Navbar({ wide, user, search, onSearch, onMenu, onAdd, themeName, onTheme, onUser }) {
  const t = useTheme();
  const s = useStyles();
  const locked = !user; // belum login: cari & tambah belum bisa dipakai

  return (
    <View style={s.navbar}>
      {wide ? (
        <View style={[s.brand, s.brandWide]}>
          <View style={s.logo}><MaterialCommunityIcons name="bookshelf" size={24} color={t.ribbonText} /></View>
          <Text style={s.brandText}>Book Station</Text>
        </View>
      ) : (
        <Icon name="menu" color={t.frameText} label="Buka menu" onPress={onMenu} style={{ width: 44 }} />
      )}

      <View style={[s.search, locked && { opacity: 0.5 }]}>
        <MaterialCommunityIcons name="magnify" size={20} color={t.frameMuted} />
        <TextInput
          style={s.searchInput} value={search} onChangeText={onSearch} editable={!locked}
          placeholder={wide ? 'Cari judul atau penulis' : 'Cari'} placeholderTextColor={t.frameMuted}
          accessibilityLabel="Cari buku"
        />
        {search ? <Icon name="close" size={18} color={t.frameMuted} label="Hapus pencarian" onPress={() => onSearch('')} style={{ padding: 4 }} /> : null}
      </View>

      <View style={s.navRight}>
        {!locked && (
          <Pressable style={[s.navAdd, !wide && { paddingHorizontal: 9 }]} onPress={onAdd} accessibilityLabel="Tambah buku">
            <MaterialCommunityIcons name="plus" size={20} color={t.ribbonText} />
            {wide && <Text style={s.navAddText}>Tambah buku</Text>}
          </Pressable>
        )}
        <Icon name={themeName === 'gelap' ? 'white-balance-sunny' : 'weather-night'} color={t.frameText}
          label="Ganti tema" onPress={() => onTheme(themeName === 'gelap' ? 'terang' : 'gelap')} />
        {!locked && wide && (
          <Pressable style={s.user} onPress={onUser} accessibilityLabel="Pengaturan akun">
            <View style={s.avatar}><Text style={s.avatarText}>{user.charAt(0).toUpperCase()}</Text></View>
            <Text style={s.userName} numberOfLines={1}>{user}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
