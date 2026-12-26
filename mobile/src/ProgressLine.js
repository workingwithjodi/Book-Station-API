import { View } from 'react-native';
import { useStyles } from './theme';

export default function ProgressLine({ percent = 0 }) {
  const s = useStyles();
  return (
    <View style={s.progressTrack}>
      <View style={[s.progressFill, { width: `${percent}%` }]} />
    </View>
  );
}
