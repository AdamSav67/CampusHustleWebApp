import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useAuth } from '../context/AuthContext';
import { createService, getServiceById, updateService } from '../services/serviceService';
import { generateServiceDescription } from '../services/aiService';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'ServiceForm'>;

const URI_DEFAULT_LOCATION = {
  lat: 41.4862,
  lng: -71.5304,
  address: 'University of Rhode Island, Kingston RI',
};

export function ServiceFormScreen({ route, navigation }: Props) {
  const editingServiceId = route.params?.serviceId;
  const { user, profile } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [address, setAddress] = useState(URI_DEFAULT_LOCATION.address);
  const [lat, setLat] = useState(String(URI_DEFAULT_LOCATION.lat));
  const [lng, setLng] = useState(String(URI_DEFAULT_LOCATION.lng));
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!editingServiceId) {
      return;
    }

    getServiceById(editingServiceId).then((service) => {
      if (!service) {
        return;
      }
      setTitle(service.title);
      setDescription(service.description);
      setPrice(String(service.price));
      setCategory(service.category);
      setImageUrl(service.imageUrls[0] || '');
      setAddress(service.location.address || URI_DEFAULT_LOCATION.address);
      setLat(String(service.location.lat));
      setLng(String(service.location.lng));
    });
  }, [editingServiceId]);

  const onGenerateDescription = async () => {
    if (!title.trim() || !category.trim()) {
      Alert.alert('Need title + category', 'Enter title and category before using AI assist.');
      return;
    }

    setAiLoading(true);
    try {
      const generated = await generateServiceDescription({
        title,
        category,
        details: description,
      });
      setDescription(generated);
    } catch (error) {
      Alert.alert('AI unavailable', (error as Error).message);
    } finally {
      setAiLoading(false);
    }
  };

  const onSave = async () => {
    if (!user || !profile) {
      return;
    }

    if (!title.trim() || !description.trim() || !category.trim()) {
      Alert.alert('Missing fields', 'Title, description, and category are required.');
      return;
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      Alert.alert('Invalid price', 'Enter a valid non-negative price.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        providerId: user.uid,
        providerName: profile.displayName,
        providerEmail: profile.email,
        title: title.trim(),
        description: description.trim(),
        price: numericPrice,
        category: category.trim(),
        imageUrls: imageUrl ? [imageUrl.trim()] : [],
        location: {
          address: address.trim(),
          lat: Number(lat),
          lng: Number(lng),
        },
      };

      if (editingServiceId) {
        await updateService(editingServiceId, payload);
      } else {
        await createService(payload);
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Unable to save', (error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TextInput style={styles.input} placeholder="Title" value={title} onChangeText={setTitle} />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Description"
        multiline
        numberOfLines={4}
        value={description}
        onChangeText={setDescription}
      />

      <Pressable style={styles.aiButton} onPress={onGenerateDescription} disabled={aiLoading}>
        <Text style={styles.aiText}>{aiLoading ? 'Generating...' : 'AI assist description'}</Text>
      </Pressable>

      <TextInput
        style={styles.input}
        placeholder="Price"
        keyboardType="decimal-pad"
        value={price}
        onChangeText={setPrice}
      />
      <TextInput
        style={styles.input}
        placeholder="Category"
        value={category}
        onChangeText={setCategory}
      />
      <TextInput
        style={styles.input}
        placeholder="Image URL (optional)"
        value={imageUrl}
        onChangeText={setImageUrl}
      />

      <Text style={styles.sectionTitle}>Location</Text>
      <TextInput
        style={styles.input}
        placeholder="Address"
        value={address}
        onChangeText={setAddress}
      />
      <View style={styles.row}>
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="Latitude"
          keyboardType="decimal-pad"
          value={lat}
          onChangeText={setLat}
        />
        <TextInput
          style={[styles.input, styles.half]}
          placeholder="Longitude"
          keyboardType="decimal-pad"
          value={lng}
          onChangeText={setLng}
        />
      </View>

      <Pressable style={styles.saveButton} onPress={onSave} disabled={saving}>
        <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save service'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  multiline: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  half: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2,
  },
  aiButton: {
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  aiText: {
    color: colors.primary,
    fontWeight: '700',
  },
  saveButton: {
    marginTop: 10,
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  saveText: {
    color: '#fff',
    fontWeight: '700',
  },
});
