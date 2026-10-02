import { StyleSheet, Text } from 'react-native';

type EmptyMessageProps = {
  text: string;
  color: string;
};

// Small muted message shown when a filtered/search list has no results.
export function EmptyMessage({ text, color }: EmptyMessageProps) {
  return <Text style={[styles.text, { color }]}>{text}</Text>;
}

const styles = StyleSheet.create({
  text: { fontSize: 13, marginBottom: 22, lineHeight: 19 },
});
