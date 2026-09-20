import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

type FieldProps = { label: string } & React.ComponentProps<typeof TextInput>;

export function Field({ label, ...props }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput {...props} placeholderTextColor="#9AA69D" style={styles.input} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 15,
  },
  label: {
    color: '#405047',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 7,
  },
  input: {
    height: 49,
    borderWidth: 1,
    borderColor: '#DCE4DB',
    borderRadius: 11,
    backgroundColor: '#FFF',
    paddingHorizontal: 14,
    color: '#173A2A',
    fontSize: 13,
  },
});
