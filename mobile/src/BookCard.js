import { Pressable, Text, View } from 'react-native';
import { coverUrl } from './api';
import { formatSize, progressOf } from './format';
import Cover from './Cover';
import Icon from './Icon';
import ProgressLine from './ProgressLine';
import { useStyles, useTheme } from './theme';

// Pita pembatas buku yang menggantung di sampul, menunjukkan persen terbaca
function Ribbon({ percent }) {
  const s = useStyles();
  return (
    <View style={s.ribbon} pointerEvents="none">
      <View style={s.ribbonBody}><Text style={s.ribbonText}>{percent}%</Text></View>
      <View style={s.ribbonTail} />
    </View>
  );
}

export default function BookCard({ book, compact, trash, onOpen, onFavorite, onToRead, onHaveRead, onMore, onRestore, onDeleteForever }) {
  const t = useTheme();
  const s = useStyles();
  const hasPdf = Boolean(book.berkas);
  const percent = progressOf(book);
  const info = hasPdf ? `PDF, ${formatSize(book.ukuran)}` : 'Tanpa file PDF';

  return (
    <View style={s.card}>
      <Pressable style={s.cardRow} onPress={trash ? undefined : onOpen}>
        <View>
          <Cover uri={book.sampul ? coverUrl(book.sampul) : null} judul={book.judul}
            width={compact ? 72 : 96} height={compact ? 106 : 142} />
          {percent > 0 && <Ribbon percent={percent} />}
        </View>
        <View style={s.cardBody}>
          <View>
            <Text style={s.cardTitle} numberOfLines={3}>{book.judul}</Text>
            {book.penulis ? <Text style={s.cardSub} numberOfLines={1}>{book.penulis}</Text> : null}
            <Text style={s.cardSub}>{info}</Text>
          </View>
          {hasPdf && (
            <View>
              <ProgressLine percent={percent} />
              <Text style={s.cardHint}>
                {book.halaman > 0
                  ? `Hal. ${book.halaman} dari ${book.total_halaman}`
                  : book.total_halaman ? `${book.total_halaman} halaman` : 'Belum dibaca'}
              </Text>
            </View>
          )}
        </View>
      </Pressable>
      {trash ? (
        <View style={s.cardIcons}>
          <Icon name="delete-restore" label="Pulihkan" onPress={onRestore} color={t.accent} />
          <Icon name="delete-forever-outline" label="Hapus permanen" onPress={onDeleteForever} color={t.danger} />
        </View>
      ) : (
        <View style={s.cardIcons}>
          <Icon name={book.favorit ? 'heart' : 'heart-outline'} label="Favorit" onPress={onFavorite} color={book.favorit ? t.danger : t.icon} />
          <Icon name={book.status === 'mau' ? 'clock' : 'clock-outline'} label="Mau dibaca" onPress={onToRead} color={book.status === 'mau' ? t.accent : t.icon} />
          <Icon name={book.status === 'selesai' ? 'check-circle' : 'check-circle-outline'} label="Sudah dibaca" onPress={onHaveRead} color={book.status === 'selesai' ? t.accent : t.icon} />
          <Icon name="book-open-variant" label="Baca" onPress={onOpen} disabled={!hasPdf} />
          <Icon name="dots-horizontal" label="Menu buku" onPress={onMore} />
        </View>
      )}
    </View>
  );
}
