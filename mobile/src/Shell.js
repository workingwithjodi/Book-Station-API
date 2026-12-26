import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { WIDE, useStyles } from './theme';

// Kerangka semua laman: navbar + sidebar + isi
export default function Shell({ children, user = '', section, onSelect, counts, search = '', onSearch, onAdd, themeName, onTheme }) {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const wide = useWindowDimensions().width >= WIDE;
  const [open, setOpen] = useState(false);

  return (
    <View style={[s.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Navbar wide={wide} user={user} search={search} onSearch={onSearch} onAdd={onAdd}
        onMenu={() => setOpen(!open)} onUser={() => onSelect('pengaturan')} themeName={themeName} onTheme={onTheme} />
      <View style={s.body}>
        <Sidebar wide={wide} open={open} onClose={() => setOpen(false)} section={section}
          onSelect={onSelect || (() => {})} counts={counts} locked={!user} />
        <View style={s.content}>{children}</View>
      </View>
    </View>
  );
}
