import { StyleSheet, View } from 'react-native';
import { Field } from './Field';

type SignUpFieldsProps = {
  name: string;
  onChangeName: (value: string) => void;
  birthDate: string;
  onChangeBirthDate: (value: string) => void;
  cep: string;
  onChangeCep: (value: string) => void;
  onCepBlur: () => void;
  street: string;
  onChangeStreet: (value: string) => void;
  neighborhood: string;
  onChangeNeighborhood: (value: string) => void;
  city: string;
  onChangeCity: (value: string) => void;
  instagram: string;
  onChangeInstagram: (value: string) => void;
  loadingAddress: boolean;
};

export function SignUpFields({
  name, onChangeName, birthDate, onChangeBirthDate, cep, onChangeCep, onCepBlur,
  street, onChangeStreet, neighborhood, onChangeNeighborhood, city, onChangeCity,
  instagram, onChangeInstagram, loadingAddress,
}: SignUpFieldsProps) {
  return (
    <>
      <Field label="Nome completo" placeholder="Como podemos te chamar?" value={name} onChangeText={onChangeName} autoCapitalize="words" />
      <View style={styles.row}>
        <View style={styles.half}>
          <Field label="Data de nascimento" placeholder="DD/MM/AAAA" value={birthDate} onChangeText={onChangeBirthDate} keyboardType="numeric" />
        </View>
        <View style={styles.half}>
          <Field label="CEP" placeholder="00000-000" value={cep} onChangeText={onChangeCep} keyboardType="numeric" onBlur={onCepBlur} />
        </View>
      </View>
      <Field
        label={loadingAddress ? 'Buscando endereço...' : 'Rua'}
        placeholder="Preenchido pelo CEP"
        value={street}
        onChangeText={onChangeStreet}
        editable={!loadingAddress}
      />
      <View style={styles.row}>
        <View style={styles.half}>
          <Field label="Bairro" placeholder="Preenchido pelo CEP" value={neighborhood} onChangeText={onChangeNeighborhood} editable={!loadingAddress} />
        </View>
        <View style={styles.half}>
          <Field label="Cidade" placeholder="Preenchido pelo CEP" value={city} onChangeText={onChangeCity} editable={!loadingAddress} />
        </View>
      </View>
      <Field label="Instagram" placeholder="@seuusuario" value={instagram} onChangeText={onChangeInstagram} autoCapitalize="none" />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});
