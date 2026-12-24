import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Action, Button, Chip, Page, Sheet } from '../components/Ui';
import { DayCard, Week } from '../components/PlanCards';
import { U } from '../constants/theme';
import { today, WEEK } from '../constants/labels';
import { useTraining } from '../context/WorkoutContext';
export default function CalendarScreen() {
  const [index, setIndex] = useState(today),
    [edit, setEdit] = useState(false),
    [open, setOpen] = useState(true);
  const { plan, save, error } = useTraining();
  const day = plan?.days.find((d) => d.id === plan.schedule?.[index]);
  async function assign(id: string) {
    if (plan && (await save({ ...plan, schedule: { ...plan.schedule, [index]: id } }))) setEdit(false);
  }
  return (
    <Page title="Takvim" right={<Action label="Geçmiş" name="time-outline" onPress={() => router.push('/history')} />}>
      <Week value={index} onPick={setIndex} schedule={plan?.schedule} />
      {day ? (
        <>
          <View style={U.between}>
            <Text style={U.heading}>{plan?.name}</Text>
            <Text style={U.link} onPress={() => setEdit(true)}>
              Günü değiştir
            </Text>
          </View>
          <DayCard day={day} open={open} toggle={() => setOpen(!open)} />
        </>
      ) : (
        <View style={[U.center, { gap: 18, paddingVertical: 120 }]}>
          <Text style={U.label}>{plan ? 'Bu güne antrenman atanmadı' : 'Program oluştur ve takvime ata'}</Text>
          <Button
            mode="outline"
            label={plan ? 'Antrenman ata' : 'Antrenmana git'}
            onPress={() => (plan ? setEdit(true) : router.push('/programs'))}
          />
        </View>
      )}
      {!!error && <Text style={U.danger}>{error}</Text>}
      <Sheet open={edit} title={WEEK[index] + ' • Her hafta'} close={() => setEdit(false)}>
        {plan?.days.map((d) => (
          <Chip text={d.title} key={d.id} active={day?.id === d.id} onPress={() => assign(d.id)} />
        ))}
        <Button mode="dark" label="Dinlenme günü" onPress={() => assign('')} />
      </Sheet>
    </Page>
  );
}
