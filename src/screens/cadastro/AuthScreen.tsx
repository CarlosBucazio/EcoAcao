import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AuthenticatedUser } from '../../types/navigation';
import { supabase } from '../../lib/supabase';
import { Field } from '../../components/auth/Field';

type Profile = {
  name: string;
  bio: string;
  total_points: number;
  birth_date: string | null;
  cep: string | null;
  street: string | null;
  neighborhood: string | null;
  city: string | null;
  instagram: string | null;
  avatar_url: string | null;
};

export function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: AuthenticatedUser) => void }) {
  const [isLogin, setIsLogin] = useState(false);
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [instagram, setInstagram] = useState('');
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = async () => {
    if (!email.trim() || !password.trim() || (!isLogin && (!name.trim() || !birthDate.trim() || !cep.trim()))) {
      Alert.alert('Preencha seus dados', 'Confira os campos obrigatórios antes de continuar.');
      return;
    }

    const credentials = { email: email.trim(), password };
    let result = isLogin
      ? await supabase.auth.signInWithPassword(credentials)
      : await supabase.auth.signUp({
          ...credentials,
          options: { data: getSignUpData({ name, birthDate, cep, street, neighborhood, city, instagram }) },
        });

    if (result.error) {
      Alert.alert('Não foi possível continuar', result.error.message);
      return;
    }
    if (!isLogin && !result.data.session) {
      result = await supabase.auth.signInWithPassword(credentials);
    }
    if (result.error) {
      Alert.alert('Não foi possível entrar', 'A conta foi criada, mas o acesso automático foi bloqueado pelo Supabase. Desative a confirmação de e-mail nas configurações de autenticação.');
      return;
    }
    if (!result.data.session || !result.data.user) {
      Alert.alert('Não foi possível continuar', 'O Supabase não retornou os dados do usuário.');
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', result.data.user.id)
      .single();
    if (profileError || !profile) {
      Alert.alert('Conta criada', 'Seu acesso foi criado. O perfil ainda está sendo preparado.');
      return;
    }
    onAuthenticated(createUser(result.data.user, profile, credentials.email));
    Alert.alert(isLogin ? 'Login realizado' : 'Conta criada', isLogin ? 'Bem-vinda de volta ao EcoAção.' : 'Sua jornada sustentável começa agora.');
  };

  const lookupAddress = async () => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;
    setLoadingAddress(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const address = await response.json();
      if (address.erro) {
        Alert.alert('CEP não encontrado', 'Confira o CEP informado.');
        return;
      }
      setStreet(address.logradouro ?? '');
      setNeighborhood(address.bairro ?? '');
      setCity(address.localidade ?? '');
    } catch {
      Alert.alert('Não foi possível buscar o endereço', 'Verifique sua conexão e tente novamente.');
    } finally {
      setLoadingAddress(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.kicker}>
            {isLogin ? 'BEM-VINDA DE VOLTA' : 'FAZER PARTE'}
          </Text>
          <Text style={styles.title}>
            {isLogin ? 'Entrar na conta' : 'Comece sua jornada.'}
          </Text>
          <Text style={styles.subtitle}>
            {isLogin
              ? 'Acompanhe seu impacto e suas horas complementares.'
              : 'Crie seu perfil e transforme boas intenções em ações.'}
          </Text>
        </View>

        <View style={styles.switcher}>
          <TouchableOpacity
            style={[styles.switchItem, !isLogin && styles.switchActive]}
            onPress={() => setIsLogin(false)}
          >
            <Text style={[styles.switchText, !isLogin && styles.switchTextActive]}>
              Criar conta
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.switchItem, isLogin && styles.switchActive]}
            onPress={() => setIsLogin(true)}
          >
            <Text style={[styles.switchText, isLogin && styles.switchTextActive]}>
              Já tenho conta
            </Text>
          </TouchableOpacity>
        </View>

        {!isLogin && (
          <>
            <Field
              label="Nome completo"
              placeholder="Como podemos te chamar?"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <View style={styles.row}>
              <View style={styles.half}>
                <Field
                  label="Data de nascimento"
                  placeholder="DD/MM/AAAA"
                  value={birthDate}
                  onChangeText={setBirthDate}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.half}>
                <Field
                  label="CEP"
                  placeholder="00000-000"
                  value={cep}
                  onChangeText={setCep}
                  keyboardType="numeric"
                  onBlur={lookupAddress}
                />
              </View>
            </View>
            <Field
              label={loadingAddress ? 'Buscando endereço...' : 'Rua'}
              placeholder="Preenchido pelo CEP"
              value={street}
              onChangeText={setStreet}
              editable={!loadingAddress}
            />
            <View style={styles.row}>
              <View style={styles.half}>
                <Field
                  label="Bairro"
                  placeholder="Preenchido pelo CEP"
                  value={neighborhood}
                  onChangeText={setNeighborhood}
                  editable={!loadingAddress}
                />
              </View>
              <View style={styles.half}>
                <Field
                  label="Cidade"
                  placeholder="Preenchido pelo CEP"
                  value={city}
                  onChangeText={setCity}
                  editable={!loadingAddress}
                />
              </View>
            </View>
            <Field
              label="Instagram"
              placeholder="@seuusuario"
              value={instagram}
              onChangeText={setInstagram}
              autoCapitalize="none"
            />
          </>
        )}

        <Field
          label="E-mail"
          placeholder="voce@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Field
          label="Senha"
          placeholder="Crie uma senha segura"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.submit} onPress={submit}>
          <Text style={styles.submitText}>
            {isLogin ? 'Entrar no EcoAção' : 'Criar minha conta'}
          </Text>
          <Text style={styles.submitArrow}>›</Text>
        </TouchableOpacity>
        <Text style={styles.terms}>
          Ao continuar, você concorda com nossos termos de uso e política de privacidade.
        </Text>
        <View style={styles.impact}>
          <Text style={styles.impactNumber}>1.240</Text>
          <Text style={styles.impactText}>
            pessoas já estão fazendo a diferença com o EcoAção
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function getSignUpData(data: {
  name: string;
  birthDate: string;
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  instagram: string;
}) {
  return {
    name: data.name.trim(),
    birth_date: toIsoDate(data.birthDate),
    cep: data.cep.trim(),
    street: data.street.trim(),
    neighborhood: data.neighborhood.trim(),
    city: data.city.trim(),
    instagram: normalizeInstagram(data.instagram),
  };
}

function createUser(user: { id: string; email?: string | null }, profile: Profile, fallbackEmail: string): AuthenticatedUser {
  return {
    id: user.id,
    name: profile.name,
    bio: profile.bio,
    totalPoints: profile.total_points,
    completedEvents: [],
    birthDate: profile.birth_date ?? '',
    cep: profile.cep ?? '',
    email: user.email ?? fallbackEmail,
    street: profile.street ?? '',
    neighborhood: profile.neighborhood ?? '',
    city: profile.city ?? '',
    instagram: profile.instagram ?? '',
    avatarUrl: profile.avatar_url ?? undefined,
  };
}

function toIsoDate(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 8) return `${digits.slice(4)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`;
  const parts = value.trim().split('/');
  return parts.length === 3 ? `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}` : '';
}

function normalizeInstagram(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F1',
  },
  content: {
    padding: 22,
    paddingTop: 55,
    paddingBottom: 35,
  },
  header: {
    marginBottom: 22,
  },
  kicker: {
    color: '#6F7D72',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    color: '#173A2A',
    fontSize: 29,
    lineHeight: 34,
    fontWeight: '800',
    marginTop: 8,
  },
  subtitle: {
    color: '#6F7D72',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
    maxWidth: 320,
  },
  switcher: {
    flexDirection: 'row',
    backgroundColor: '#E7EDE5',
    borderRadius: 12,
    padding: 4,
    marginBottom: 23,
  },
  switchItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 9,
  },
  switchActive: {
    backgroundColor: '#FFF',
    shadowColor: '#173A2A',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
  },
  switchText: {
    color: '#758279',
    fontSize: 12,
    fontWeight: '700',
  },
  switchTextActive: {
    color: '#1B653E',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  submit: {
    backgroundColor: '#1B653E',
    minHeight: 54,
    borderRadius: 13,
    marginTop: 7,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  submitArrow: {
    color: '#B7D7B7',
    fontSize: 25,
    marginLeft: 10,
    marginTop: -2,
  },
  terms: {
    color: '#9AA69D',
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 14,
    paddingHorizontal: 12,
  },
  impact: {
    marginTop: 30,
    borderTopWidth: 1,
    borderTopColor: '#DCE4DB',
    paddingTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  impactNumber: {
    color: '#1B653E',
    fontSize: 23,
    fontWeight: '800',
    marginRight: 10,
  },
  impactText: {
    flex: 1,
    color: '#6F7D72',
    fontSize: 11,
    lineHeight: 15,
  },
});
