import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { listServices } from '../services/serviceService';
import { Service } from '../types/models';
import { ServiceCard } from '../components/ServiceCard';
import { colors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackScreenProps<RootStackParamList>['navigation']>();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const next = await listServices();
      setServices(next);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Services near URI</Text>
          <Text style={styles.subtitle}>Book trusted students in minutes.</Text>
        </View>
        <Pressable style={styles.addButton} onPress={() => navigation.navigate('ServiceForm')}>
          <Text style={styles.addText}>+ Offer</Text>
        </Pressable>
      </View>

      <FlatList
        data={services}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        renderItem={({ item }) => (
          <ServiceCard
            service={item}
            onPress={(service) => navigation.navigate('ServiceDetail', { serviceId: service.id })}
          />
        )}
        ListEmptyComponent={!loading ? <Text style={styles.empty}>No services yet.</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerRow: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    color: colors.mutedText,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  addText: {
    color: '#fff',
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  empty: {
    textAlign: 'center',
    color: colors.mutedText,
    marginTop: 32,
  },
});
