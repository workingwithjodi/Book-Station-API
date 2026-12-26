import { Image, Text, View } from 'react-native';
import { FONT } from './theme';

const palette = ['#5B37A6', '#9C3D5E', '#35508F', '#7A4A24', '#3F6B4A', '#4A3B63'];

// Sampul buku: gambar kalau ada, kalau tidak "sampul kain" berisi judul
export default function Cover({ uri, judul = '', width = 80, height = 118 }) {
  const base = { width, height, borderTopLeftRadius: 3, borderBottomLeftRadius: 3, borderTopRightRadius: 9, borderBottomRightRadius: 9 };
  if (uri) {
    return <Image source={{ uri }} style={[base, { backgroundColor: '#E7E3EF', borderWidth: 1, borderColor: 'rgba(91,55,166,0.3)' }]} resizeMode="cover" />;
  }
  const sum = [...judul].reduce((a, c) => a + c.charCodeAt(0), 0);
  return (
    <View style={[base, { backgroundColor: palette[sum % palette.length], overflow: 'hidden', justifyContent: 'flex-end' }]}>
      {/* lipatan punggung buku */}
      <View style={{ position: 'absolute', left: 6, top: 0, bottom: 0, width: 2, backgroundColor: 'rgba(255,255,255,0.28)' }} />
      <Text numberOfLines={4} style={{ color: '#fff', fontFamily: FONT.title, fontSize: Math.max(10, width * 0.13), padding: 8, paddingLeft: 14 }}>
        {judul.trim() || 'Tanpa judul'}
      </Text>
    </View>
  );
}
