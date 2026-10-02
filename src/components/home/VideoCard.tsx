import { Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { VideoItem } from '../../types/navigation';

type VideoCardProps = {
  video: VideoItem;
  colors: { surface: string; border: string; text: string; primary: string };
};

export function VideoCard({ video, colors }: VideoCardProps) {
  return (
    <TouchableOpacity style={[styles.videoCard, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => Linking.openURL(video.youtubeUrl)}>
      <View>
        <Image source={typeof video.thumbnail === 'number' ? video.thumbnail : { uri: video.thumbnail }} style={styles.videoImage} />
        <View style={styles.duration}><Text style={styles.durationText}>{video.duration}</Text></View>
      </View>
      <View style={styles.videoCopy}>
        <Text style={styles.videoEyebrow}>GUIA RÁPIDO</Text>
        <Text style={[styles.videoTitle, { color: colors.text }]}>{video.title}</Text>
        <Text style={[styles.videoLink, { color: colors.primary }]}>Assistir no YouTube  ›</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  videoCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 9, flexDirection: 'row', marginBottom: 12, borderWidth: 1, borderColor: '#E6EAE4' },
  videoImage: { width: 112, height: 76, borderRadius: 9 },
  duration: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#173A2A', paddingHorizontal: 5, paddingVertical: 2, borderRadius: 3 },
  durationText: { color: '#FFF', fontSize: 9, fontWeight: '700' },
  videoCopy: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  videoEyebrow: { color: '#C56A35', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  videoTitle: { color: '#173A2A', fontSize: 14, fontWeight: '700', marginTop: 4 },
  videoLink: { color: '#1B653E', fontSize: 11, fontWeight: '700', marginTop: 7 },
});
