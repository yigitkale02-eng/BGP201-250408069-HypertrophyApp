import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Atlas } from '../components/Atlas';
import { Action, Button, Chip, Page, Sheet } from '../components/Ui';
import { C, U } from '../constants/theme';
import { FRONT, BACK, zoneName, type Zone } from '../data/regions';
import { EXERCISE_DATABASE } from '../data/exercises';
import { useTraining } from '../context/WorkoutContext';
const ROUND = { backgroundColor: C.white, borderRadius: 24 };
export default function MuscleScreen() {
  const [rear, setRear] = useState(false),
    [open, setOpen] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 }),
    [zone, setZone] = useState('');
  const { active, favorites, atlasModel, selectAtlas, loaded } = useTraining();
  function show(z: Zone) {
    if (zone) return;
    setOpen(false);
    setZone(zoneName(z));
    setTimeout(() => {
      router.push({ pathname: '/browse', params: { region: zoneName(z) } });
      setZone('');
    }, 180);
  }
  const search = () => router.push('/browse');
  return (
    <Page
      title={zone || 'Egzersizler'}
      scroll={false}
      right={<Action name="search-outline" label="Egzersiz ara" onPress={search} />}
    >
      <View style={[U.row, U.center, { paddingVertical: 5 }]}>
        <Chip text="Erkek" icon="male" active={atlasModel === 'male'} onPress={() => loaded && selectAtlas('male')} />
        <Chip text="Kadın" icon="female" active={atlasModel === 'female'} onPress={() => loaded && selectAtlas('female')} />
      </View>
      <View style={[U.fill, U.center]} onLayout={(e) => setSize(e.nativeEvent.layout)}>
        {size.height > 30 && (
          <Atlas height={Math.min(size.height - 20, size.width * 1.99, 760)} rear={rear} onPick={show} selected={zone} />
        )}
        <View style={{ position: 'absolute', left: 16, top: 20, gap: 11 }}>
          <Action style={ROUND} label="Kas grupları" name="body-outline" color={C.bg} onPress={() => setOpen(true)} />
          <Action
            style={ROUND}
            label={rear ? 'Ön görünümü aç' : 'Arka görünümü aç'}
            name="sync-outline"
            color={C.bg}
            onPress={() => setRear(!rear)}
          />
        </View>
        <Action
          name={favorites.length ? 'heart' : 'heart-outline'}
          size={31}
          color={favorites.length ? C.red : C.white}
          label="Favoriler"
          style={{ position: 'absolute', right: 15, top: 16 }}
          onPress={() => router.push({ pathname: '/browse', params: { favorites: '1' } })}
        />
      </View>
      {active ? (
        <Button label="Antrenmana dön" icon="play" onPress={() => router.push('/session')} style={{ margin: 12 }} />
      ) : (
        <Text style={[U.small, { textAlign: 'center', marginBottom: 12 }]} onPress={search}>
          Bir kasa dokun · {EXERCISE_DATABASE.length} egzersizi keşfet
        </Text>
      )}
      <Sheet title="Kas grupları" open={open} close={() => setOpen(false)}>
        {[FRONT, BACK].map((zones, i) => (
          <View key={i} style={U.stack}>
            <Text style={U.note}>{i ? 'ARKA' : 'ÖN'}</Text>
            <View style={U.wrap}>
              {zones.map((z) => (
                <Chip text={zoneName(z)} key={zoneName(z)} onPress={() => show(z)} />
              ))}
            </View>
          </View>
        ))}
      </Sheet>
    </Page>
  );
}
