import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootNavigator';
import { Service } from '../types/models';
import { listServices } from '../services/serviceService';
import { ServiceCard } from '../components/ServiceCard';
import { colors } from '../theme/colors';

export function SearchScreen() {
  const navigation = useNavigation<NativeStackScreenProps<RootStackParamList>['navigation']>();
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [results, setResults] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);

  const onSearch = async () => {
    setLoading(true);
    try {
      const data = await listServices({
        keyword,
        category,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      });
      setResults(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search services</Text>

      <TextInput
        style={styles.input}
        placeholder="Keyword (e.g., haircut, calculus)"
        value={keyword}
        onChangeText={setKeyword}
      />
      <TextInput
        style={styles.input}
        placeholder="Category (e.g., Tutoring)"
        value={category}
        onChangeText={setCategory}
      />
      <TextInput
        style={styles.input}
        placeholder="Max price"
        keyboardType="numeric"
        value={maxPrice}
        onChangeText={setMaxPrice}
      />

      <Pressable style={styles.button} onPress={onSearch} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Searching...' : 'Apply filters'}</Text>
      </Pressable>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ServiceCard
            service={item}
            onPress={(service) => navigation.navigate('ServiceDetail', { serviceId: service.id })}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No results yet. Try a search.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
    gap: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  list: {
    gap: 10,
    paddingBottom: 24,
  },
  empty: {
    textAlign: 'center',
    color: colors.mutedText,
    marginTop: 24,
  },
});
