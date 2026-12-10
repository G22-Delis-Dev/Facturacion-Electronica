import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { WebView } from 'react-native-webview';
import RemoteList from '../RemoteList';
import { videosService } from '../contentService';
import { theme } from '../../../core/theme';

export function VideosList({ navigation }) {
  return (
    <RemoteList
      fetcher={videosService.list}
      emptyText="No hay videos por ahora."
      renderItem={({ item }) => (
        <TouchableOpacity style={s.card} onPress={() => navigation.navigate('VideoPlayer', { item })}>
          <View>
            {item.thumbnail ? <Image source={{ uri: item.thumbnail }} style={s.thumb} /> : <View style={[s.thumb, s.noThumb]} />}
            <View style={s.play}><Text style={s.playTxt}>▶</Text></View>
          </View>
          <View style={{ padding: theme.spacing.md }}>
            <Text style={s.title}>{item.titulo}</Text>
            {item.descripcion ? <Text style={s.muted} numberOfLines={2}>{item.descripcion}</Text> : null}
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

// Archivos directos (mp4, m3u8...) con expo-video.
function DirectVideo({ url }) {
  const player = useVideoPlayer(url, (p) => { p.play(); });
  return <VideoView player={player} style={s.video} nativeControls allowsFullscreen allowsPictureInPicture />;
}

export function VideoPlayerScreen({ route }) {
  const { item } = route.params;
  return (
    <ScrollView>
      {item.youtube ? (
        // YouTube se reproduce dentro de la app con su reproductor embebido.
        <WebView
          style={s.video}
          // Se carga dentro de un HTML con origen propio: YouTube exige un Referer válido (error 153 sin él).
          source={{
            baseUrl: 'https://factura.ia3x.com/',
            html: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%}</style></head><body><iframe src="https://www.youtube.com/embed/${item.youtube}?playsinline=1&origin=https://factura.ia3x.com" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></body></html>`,
          }}
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          javaScriptEnabled
        />
      ) : item.url ? (
        <DirectVideo url={item.url} />
      ) : (
        <View style={[s.video, s.noThumb]}><Text style={{ color: '#fff' }}>Este video no tiene enlace.</Text></View>
      )}
      <View style={{ padding: theme.spacing.md }}>
        <Text style={s.h1}>{item.titulo}</Text>
        {item.descripcion ? <Text style={s.body}>{item.descripcion}</Text> : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: theme.colors.card, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius, marginBottom: theme.spacing.md, overflow: 'hidden' },
  thumb: { width: '100%', height: 170, backgroundColor: theme.colors.border },
  noThumb: { backgroundColor: theme.colors.ink, alignItems: 'center', justifyContent: 'center' },
  play: { position: 'absolute', alignSelf: 'center', top: 60, width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  playTxt: { color: '#fff', fontSize: 20 },
  title: { fontSize: 17, fontWeight: '800', color: theme.colors.ink },
  h1: { fontSize: 22, fontWeight: '800', color: theme.colors.ink },
  muted: { color: theme.colors.muted, marginTop: 4 },
  body: { color: theme.colors.ink, fontSize: 15, lineHeight: 22, marginTop: theme.spacing.sm },
  video: { width: '100%', height: 230, backgroundColor: '#000' },
});
