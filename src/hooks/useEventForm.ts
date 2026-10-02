import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { AuthenticatedUser } from '../types/navigation';
import { EVENT_CATEGORIES, EventCategory } from '../data/categories';

export function useEventForm(user: AuthenticatedUser | null, onCreated: () => Promise<void> | void) {
  const [visible, setVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<EventCategory>(EVENT_CATEGORIES[0]);
  const [cep, setCep] = useState('');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [hours, setHours] = useState('');
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);

  const open = () => setVisible(true);

  const close = () => {
    setVisible(false);
    setTitle('');
    setDescription('');
    setCategory(EVENT_CATEGORIES[0]);
    setCep('');
    setLocation('');
    setLatitude(null);
    setLongitude(null);
    setHours('');
    setImage(null);
  };

  const lookupCep = async () => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const address = await response.json();
      if (address.erro) throw new Error('CEP não encontrado.');
      const text = [address.logradouro, address.bairro, address.localidade, address.uf].filter(Boolean).join(', ');
      setLocation(text);
      const geocode = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(text)}`, { headers: { 'User-Agent': 'EcoAcao/1.0' } });
      const results = await geocode.json();
      if (!results[0]) throw new Error('Não foi possível localizar este CEP no mapa.');
      setLatitude(Number(results[0].lat));
      setLongitude(Number(results[0].lon));
    } catch (error) {
      Alert.alert('Local não encontrado', error instanceof Error ? error.message : 'Confira o CEP.');
      setLatitude(null);
      setLongitude(null);
    }
  };

  const chooseImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const submit = async () => {
    if (!user) {
      Alert.alert('Entre na sua conta', 'Faça login para cadastrar um evento.');
      return;
    }
    if (!hasSupabaseConfig) {
      Alert.alert('Modo local', 'A criação de eventos exige o Supabase configurado.');
      return;
    }
    const duration = Number(hours.replace(',', '.'));
    if (!title.trim() || !description.trim() || !image || !location || latitude === null || longitude === null || !duration || duration <= 0) {
      Alert.alert('Preencha o evento', 'Informe nome, descrição, foto, CEP, local e horas de duração.');
      return;
    }
    setSaving(true);
    try {
      const file = await fetch(image.uri).then((response) => response.blob());
      const path = `${user.id}/${Date.now()}-${image.fileName ?? 'evento.jpg'}`;
      const upload = await supabase.storage.from('event-images').upload(path, file, { contentType: image.mimeType ?? 'image/jpeg', upsert: false });
      if (upload.error) throw upload.error;
      const imageUrl = supabase.storage.from('event-images').getPublicUrl(path).data.publicUrl;
      const eventEndAt = new Date(Date.now() + duration * 60 * 60 * 1000).toISOString();
      const { error } = await supabase.from('events').insert({
        created_by: user.id,
        title: title.trim(),
        description: description.trim(),
        date: new Date().toISOString().slice(0, 10),
        event_end_at: eventEndAt,
        category,
        image_url: imageUrl,
        location,
        latitude,
        longitude,
        points: 0,
        hours: duration,
      });
      if (error) throw error;
      await onCreated();
      close();
      Alert.alert('Evento criado', 'Ele já está salvo e aparece no mapa.');
    } catch (error) {
      Alert.alert('Não foi possível criar', error instanceof Error ? error.message : 'Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return {
    visible, open, close,
    title, setTitle,
    description, setDescription,
    category, setCategory,
    cep, setCep, lookupCep,
    location, setLocation,
    hours, setHours,
    image, chooseImage,
    saving, submit,
  };
}
