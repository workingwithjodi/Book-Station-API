import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from './theme';

export const MENU = [
  { key: 'sedang', icon: 'bookmark-outline', label: 'Sedang Dibaca' },
  { key: 'semua', icon: 'bookshelf', label: 'Buku & Dokumen' },
  { key: 'favorit', icon: 'heart-outline', label: 'Favorit' },
  { key: 'mau', icon: 'clock-outline', label: 'Mau Dibaca' },
  { key: 'selesai', icon: 'check-circle-outline', label: 'Sudah Dibaca' },
  { key: 'penulis', icon: 'feather', label: 'Penulis' },
  null, // garis pemisah
  { key: 'sampah', icon: 'delete-outline', label: 'Sampah' },
  { key: 'pengaturan', icon: 'cog-outline', label: 'Pengaturan' },
  { key: 'keluar', icon: 'logout', label: 'Keluar' },
];

function Menu({ rail, section, onSelect, counts, locked }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <ScrollView style={[s.sidebar, { width: rail ? 60 : 244, flexGrow: 0 }]} showsVerticalScrollIndicator={false}>
      {MENU.map((item, i) => {
        if (!item) return <View key={i} style={s.sideDivider} />;
        const active = section === item.key;
        return (
          <Pressable key={item.key} disabled={locked} onPress={() => onSelect(item.key)}
            accessibilityRole="button" accessibilityLabel={item.label}
            style={[s.sideItem, rail && s.sideRail, active && s.sideActive, locked && { opacity: 0.45 }]}>
            {active && <View style={s.sideTab} />}
            <MaterialCommunityIcons name={item.icon} size={22} color={active ? t.ribbon : t.frameMuted} />
            {!rail && <Text style={[s.sideLabel, active && s.sideLabelActive]}>{item.label}</Text>}
            {!rail && counts?.[item.key] != null && <Text style={s.sideCount}>{counts[item.key]}</Text>}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// Layar lebar: sidebar penuh. Layar kecil: rel ikon, bisa dibuka jadi penuh di atas isi laman.
export default function Sidebar({ wide, open, onClose, ...props }) {
  const s = useStyles();
  if (wide) return <Menu {...props} />;
  return (
    <>
      <Menu rail {...props} />
      {open && (
        <View style={[StyleSheet.absoluteFill, { zIndex: 30, flexDirection: 'row' }]}>
          <View style={[s.sidebar, { paddingHorizontal: 0, paddingBottom: 0 }]}>
            <Menu {...props} onSelect={(key) => { onClose(); props.onSelect(key); }} />
          </View>
          <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} onPress={onClose} accessibilityLabel="Tutup menu" />
        </View>
      )}
    </>
  );
}
