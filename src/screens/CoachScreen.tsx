import { useState, useRef } from 'react';
import { Text, View, ScrollView, TextInput, ActivityIndicator, Switch } from 'react-native';
import { router } from 'expo-router';
import { Action, Button, Chip, Page, Icon } from '../components/Ui';
import { C, U } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useTraining } from '../context/WorkoutContext';
import { askCoach } from '../services/kaleBotService';
import type { AiChatMessage, WorkoutProgram } from '../types';
type Message = AiChatMessage & { source?: string; program?: WorkoutProgram | null };
export default function CoachScreen() {
  const { profile } = useAuth(),
    { activate, error } = useTraining();
  const [messages, set] = useState<Message[]>([]),
    [text, type] = useState(''),
    [busy, wait] = useState(false),
    [online, connect] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  async function send(q: string) {
    if (!q.trim() || busy) return;
    const next: Message[] = [...messages, { role: 'user', text: q.trim() }];
    set(next);
    type('');
    wait(true);
    try {
      const result = await askCoach(profile, q.trim(), messages, online);
      set([...next, { role: 'assistant', ...result }]);
    } catch {
      set([...next, { role: 'assistant', text: 'Yanıt oluşturulamadı. Tekrar dene.' }]);
    } finally {
      wait(false);
    }
  }
  return (
    <Page back title="KaleBot" scroll={false}>
      <View style={{ padding: 15, backgroundColor: C.panel, gap: 5 }}>
        <View style={U.between}>
          <View style={U.row}>
            <Icon name="sparkles" color={C.link} />
            <Text style={U.heading}>Gemini</Text>
          </View>
          <Switch
            value={online}
            onValueChange={(v) => {
              connect(v);
              set([]);
            }}
            disabled={busy}
            trackColor={{ true: C.red }}
          />
        </View>
        <Text style={U.small}>
          Açarsan sohbetin son mesajları Google’a gönderilir. Kişisel bilgi yazma. Mod değişince sohbet temizlenir.
        </Text>
      </View>
      <ScrollView
        ref={scroll}
        contentContainerStyle={U.pad}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd()}
      >
        {!messages.length && (
          <>
            <Text style={U.display}>Neyi planlayalım?</Text>
            {['3 günlük program oluştur', 'RIR nedir?', 'Antrenman analizini nasıl okurum?'].map((t) => (
              <Chip key={t} text={t} onPress={() => send(t)} />
            ))}
          </>
        )}
        {messages.map((m, i) => (
          <View
            key={i}
            style={[
              U.card,
              {
                maxWidth: '94%',
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                backgroundColor: m.role === 'user' ? C.deep : C.panel,
              },
            ]}
          >
            {m.source && <Text style={U.small}>{m.source}</Text>}
            <Text selectable style={U.text}>
              {m.text}
            </Text>
            {m.program && (
              <>
                <Text style={U.label}>{m.program.name}</Text>
                {m.program.days.map((d) => (
                  <Text key={d.id} style={U.small}>
                    {d.title} · {d.exercises.length} hareket
                  </Text>
                ))}
                <Button
                  small
                  label="Taslağı kaydet ve düzenle"
                  onPress={async () => {
                    if (m.program && (await activate(m.program))) router.replace('/editor?edit=1');
                  }}
                />
              </>
            )}
          </View>
        ))}
        {busy && <ActivityIndicator color={C.red} />}
        {!!error && <Text style={U.danger}>{error}</Text>}
      </ScrollView>
      <View style={[U.row, { padding: 12 }]}>
        <TextInput
          style={[U.input, U.fill]}
          placeholderTextColor={C.muted}
          placeholder={online ? 'Gemini’ye sor' : 'Yerel rehbere sor'}
          maxLength={750}
          value={text}
          onChangeText={type}
          onSubmitEditing={() => send(text)}
        />
        <Action name="arrow-up" style={{ ...U.round, backgroundColor: C.red }} label="Gönder" onPress={() => send(text)} />
      </View>
    </Page>
  );
}
