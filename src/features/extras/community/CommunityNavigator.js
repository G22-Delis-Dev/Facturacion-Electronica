import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { theme } from '../../../core/theme';
import { NewsDetailScreen, NewsList } from './NewsScreens';
import { VideoPlayerScreen, VideosList } from './VideoScreens';
import { ForumList, NewThreadScreen, ThreadScreen } from './ForumScreens';

const Stack = createNativeStackNavigator();
const TABS = [
  { key: 'news', label: 'Noticias', Comp: NewsList },
  { key: 'videos', label: 'Videos', Comp: VideosList },
  { key: 'forum', label: 'Foro', Comp: ForumList },
];

function CommunityHome({ navigation }) {
  const [tab, setTab] = useState('news');
  const Active = TABS.find((t) => t.key === tab).Comp;
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.paper }}>
      <View style={s.segment}>
        {TABS.map((t) => (
          <TouchableOpacity key={t.key} style={[s.seg, tab === t.key && s.segOn]} onPress={() => setTab(t.key)}>
            <Text style={[s.segTxt, tab === t.key && { color: '#fff' }]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Active key={tab} navigation={navigation} />
    </View>
  );
}

export default function CommunityNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerTintColor: theme.colors.ink, contentStyle: { backgroundColor: theme.colors.paper } }}>
      <Stack.Screen name="CommunityHome" component={CommunityHome} options={{ title: 'Comunidad' }} />
      <Stack.Screen name="NewsDetail" component={NewsDetailScreen} options={{ title: 'Noticia' }} />
      <Stack.Screen name="VideoPlayer" component={VideoPlayerScreen} options={{ title: 'Video' }} />
      <Stack.Screen name="Thread" component={ThreadScreen} options={({ route }) => ({ title: route.params?.titulo ?? 'Pregunta' })} />
      <Stack.Screen name="NewThread" component={NewThreadScreen} options={{ title: 'Nueva pregunta' }} />
    </Stack.Navigator>
  );
}

const s = StyleSheet.create({
  segment: { flexDirection: 'row', margin: theme.spacing.md, marginBottom: 0, borderWidth: 1.5, borderColor: theme.colors.primary, borderRadius: theme.radius, overflow: 'hidden' },
  seg: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  segOn: { backgroundColor: theme.colors.primary },
  segTxt: { color: theme.colors.primary, fontWeight: '700' },
});
