import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthenticatedUser } from '../../types/navigation';
import { useAuthForm } from '../../hooks/useAuthForm';
import { Field } from '../../components/auth/Field';
import { AuthSwitcher } from '../../components/auth/AuthSwitcher';
import { SignUpFields } from '../../components/auth/SignUpFields';

export function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: AuthenticatedUser) => void }) {
  const insets = useSafeAreaInsets();
  const {
    isLogin, setIsLogin, name, setName, birthDate, setBirthDate, cep, setCep,
    street, setStreet, neighborhood, setNeighborhood, city, setCity, instagram, setInstagram,
    loadingAddress, email, setEmail, password, setPassword, lookupAddress, submit,
  } = useAuthForm(onAuthenticated);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]} nestedScrollEnabled keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.kicker}>{isLogin ? 'BEM-VINDA DE VOLTA' : 'FAZER PARTE'}</Text>
          <Text style={styles.title}>{isLogin ? 'Entrar na conta' : 'Comece sua jornada.'}</Text>
          <Text style={styles.subtitle}>
            {isLogin
              ? 'Acompanhe seu impacto e suas horas complementares.'
              : 'Crie seu perfil e transforme boas intenções em ações.'}
          </Text>
        </View>

        <AuthSwitcher isLogin={isLogin} onChange={setIsLogin} />

        {!isLogin && (
          <SignUpFields
            name={name} onChangeName={setName}
            birthDate={birthDate} onChangeBirthDate={setBirthDate}
            cep={cep} onChangeCep={setCep} onCepBlur={lookupAddress}
            street={street} onChangeStreet={setStreet}
            neighborhood={neighborhood} onChangeNeighborhood={setNeighborhood}
            city={city} onChangeCity={setCity}
            instagram={instagram} onChangeInstagram={setInstagram}
            loadingAddress={loadingAddress}
          />
        )}

        <Field label="E-mail" placeholder="voce@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Field label="Senha" placeholder="Crie uma senha segura" value={password} onChangeText={setPassword} secureTextEntry />

        <TouchableOpacity style={styles.submit} onPress={submit}>
          <Text style={styles.submitText}>{isLogin ? 'Entrar no EcoAção' : 'Criar minha conta'}</Text>
          <Text style={styles.submitArrow}>›</Text>
        </TouchableOpacity>
        <Text style={styles.terms}>Ao continuar, você concorda com nossos termos de uso e política de privacidade.</Text>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6F1' },
  content: { flexGrow: 1, padding: 22, paddingBottom: 24 },
  header: { marginBottom: 22 },
  kicker: { color: '#6F7D72', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#173A2A', fontSize: 29, lineHeight: 34, fontWeight: '800', marginTop: 8 },
  subtitle: { color: '#6F7D72', fontSize: 13, lineHeight: 19, marginTop: 7, maxWidth: 320 },
  submit: { backgroundColor: '#1B653E', minHeight: 54, borderRadius: 13, marginTop: 7, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  submitArrow: { color: '#B7D7B7', fontSize: 25, marginLeft: 10, marginTop: -2 },
  terms: { color: '#9AA69D', fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 14, paddingHorizontal: 12 },
});
