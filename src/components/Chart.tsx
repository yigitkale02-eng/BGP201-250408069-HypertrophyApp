import Svg, { Polyline, Circle, Line } from 'react-native-svg';
import { Text, View } from 'react-native';
import { U, C } from '../constants/theme';
import { fmtDate, numberText } from '../constants/labels';
import { Empty } from './Ui';
export function Chart({ data, unit }: { data: { date: string; value: number }[]; unit: string }) {
  if (!data.length) return <Empty text="Seçtiğin dönemde henüz bir kayıt yok." icon="stats-chart-outline" />;
  const rows = [...data].reverse();
  const values = rows.map((x) => x.value),
    min = Math.min(...values),
    max = Math.max(...values);
  const start = +new Date(rows[0].date),
    end = +new Date(data[0].date);
  const pts = rows.map(({ date, value }) => ({
    x: 10 + (end === start ? 150 : (300 * (+new Date(date) - start)) / (end - start)),
    y: max === min ? 70 : 126 - (110 * (value - min)) / (max - min),
  }));
  return (
    <View style={U.stack}>
      <View style={U.between}>
        <View>
          <Text style={U.small}>Güncel</Text>
          <Text style={U.num}>
            {numberText(data[0].value)} {unit}
          </Text>
        </View>
        <View>
          <Text style={U.small}>Fark</Text>
          <Text style={U.num}>
            {numberText(data[0].value - values[0])} {unit}
          </Text>
        </View>
      </View>
      <Svg width="100%" height={140} viewBox="0 0 320 140" preserveAspectRatio="none">
        {[16, 53, 90, 126].map((y) => (
          <Line key={y} x1="0" x2="320" y1={y} y2={y} stroke={C.border} strokeDasharray="4 5" />
        ))}
        <Polyline points={pts.map((p) => p.x + ',' + p.y).join(' ')} fill="none" strokeWidth={3} stroke={C.red} />
        {pts.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={4} fill={C.white} stroke={C.red} strokeWidth={2} />
        ))}
      </Svg>
      <View style={U.between}>
        <Text style={U.small}>{fmtDate(rows[0].date)}</Text>
        <Text style={U.small}>{fmtDate(data[0].date)}</Text>
      </View>
    </View>
  );
}
