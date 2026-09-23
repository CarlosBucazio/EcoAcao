import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type AccountFieldsFormProps = {
  colors: AppColors;
  fontScale: number;
  sectionTitleStyle: object;
  name: string;
  onChangeName: (value: string) => void;
  email: string;
  onChangeEmail: (value: string) => void;
  birthDate: string;
  onChangeBirthDate: (value: string) => void;
  cep: string;
  onChangeCep: (value: string) => void;
  street: string;
  onChangeStreet: (value: string) => void;
  neighborhood: string;
  onChangeNeighborhood: (value: string) => void;
  city: string;
  onChangeCity: (value: string) => void;
};

export function AccountFieldsForm({
  colors, fontScale, sectionTitleStyle, name, onChangeName, email, onChangeEmail, birthDate, onChangeBirthDate,
  cep, onChangeCep, street, onChangeStreet, neighborhood, onChangeNeighborhood, city, onChangeCity,
}: AccountFieldsFormProps) {
  const inputStyle = [styles.accountInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontSize: 13 * fontScale }];
  return (
    <View>
      <Text style={sectionTitleStyle}>Dados da conta</Text>
      <TextInput style={inputStyle} value={name} onChangeText={onChangeName} placeholder="Nome completo" placeholderTextColor={colors.muted} />
      <TextInput style={inputStyle} value={email} onChangeText={onChangeEmail} placeholder="E-mail" placeholderTextColor={colors.muted} keyboardType="email-address" autoCapitalize="none" />
      <TextInput style={inputStyle} value={birthDate} onChangeText={onChangeBirthDate} placeholder="Data de nascimento" placeholderTextColor={colors.muted} />
      <TextInput style={inputStyle} value={cep} onChangeText={onChangeCep} placeholder="CEP" placeholderTextColor={colors.muted} keyboardType="numeric" />
      <TextInput style={inputStyle} value={street} onChangeText={onChangeStreet} placeholder="Rua" placeholderTextColor={colors.muted} />
      <View style={styles.row}>
        <TextInput style={[inputStyle, styles.half]} value={neighborhood} onChangeText={onChangeNeighborhood} placeholder="Bairro" placeholderTextColor={colors.muted} />
        <TextInput style={[inputStyle, styles.half]} value={city} onChangeText={onChangeCity} placeholder="Cidade" placeholderTextColor={colors.muted} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  accountInput: { height: 48, borderRadius: 11, borderWidth: 1, paddingHorizontal: 13, marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
});
