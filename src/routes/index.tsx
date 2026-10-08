import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Routes() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>EcoAção · Sistema Carregado</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F6F1',
  },
  text: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#173A2A',
  },
});