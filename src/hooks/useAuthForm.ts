import { useState } from 'react';
import { Alert } from 'react-native';
import { AuthenticatedUser } from '../types/navigation';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { showError } from '../lib/errors';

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

export function useAuthForm(onAuthenticated: (user: AuthenticatedUser) => void) {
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

  const submit = async () => {
    if (!email.trim() || !password.trim() || (!isLogin && (!name.trim() || !birthDate.trim() || !cep.trim()))) {
      Alert.alert('Preencha seus dados', 'Confira os campos obrigatórios antes de continuar.');
      return;
    }

    if (!hasSupabaseConfig) {
      Alert.alert('Modo local', 'A autenticação do Supabase ainda não está configurada neste ambiente.');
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
      showError('Não foi possível continuar', result.error);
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

  return {
    isLogin, setIsLogin,
    name, setName,
    birthDate, setBirthDate,
    cep, setCep,
    street, setStreet,
    neighborhood, setNeighborhood,
    city, setCity,
    instagram, setInstagram,
    loadingAddress,
    email, setEmail,
    password, setPassword,
    lookupAddress,
    submit,
  };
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
