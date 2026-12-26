import { Modal, Pressable, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from './theme';

// items: [{ label, icon, onPress, danger }]
export default function PopupMenu({ visible, onClose, items, title, subtitle }) {
  const t = useTheme();
  const s = useStyles();
  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.overlay} onPress={onClose}>
        <Pressable style={s.sheet} onPress={() => {}}>
          {title ? <Text style={s.sheetTitle} numberOfLines={1}>{title}</Text> : null}
          {subtitle ? <Text style={s.sheetSub} numberOfLines={1}>{subtitle}</Text> : null}
          {items.map((it) => (
            <Pressable key={it.label} style={s.popupItem} onPress={() => { onClose(); it.onPress(); }}>
              <MaterialCommunityIcons name={it.icon} size={22} color={it.danger ? t.danger : t.accent} />
              <Text style={[s.popupText, it.danger && { color: t.danger }]}>{it.label}</Text>
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
