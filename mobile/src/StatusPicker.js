import { Pressable, Text, View } from 'react-native';
import { STATUS, STATUS_KEYS } from './status';
import { useStyles } from './theme';

export default function StatusPicker({ value, onChange }) {
  const s = useStyles();
  return (
    <View style={s.segments}>
      {STATUS_KEYS.map((key) => {
        const active = value === key;
        return (
          <Pressable key={key} onPress={() => onChange(key)} style={[s.segment, active && s.segmentActive]}>
            <Text style={[s.segmentText, active && s.segmentTextActive]}>{STATUS[key].label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
