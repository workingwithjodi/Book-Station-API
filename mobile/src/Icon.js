import { Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStyles, useTheme } from './theme';

// Tombol ikon (dipakai di navbar & kartu)
export default function Icon({ name, onPress, color, size = 22, disabled, label, style }) {
  const t = useTheme();
  const s = useStyles();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label}
      style={[s.iconBtn, style]} hitSlop={4}>
      <MaterialCommunityIcons name={name} size={size} color={color || t.icon} style={disabled ? { opacity: 0.35 } : null} />
    </Pressable>
  );
}
