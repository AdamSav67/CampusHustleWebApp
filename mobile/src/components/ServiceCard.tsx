import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Service } from '../types/models';
import { colors } from '../theme/colors';

export function ServiceCard({
  service,
  onPress,
}: {
  service: Service;
  onPress: (service: Service) => void;
}) {
  return (
    <Pressable style={styles.card} onPress={() => onPress(service)}>
      <Text style={styles.title}>{service.title}</Text>
      <Text numberOfLines={2} style={styles.description}>
        {service.description}
      </Text>
      <View style={styles.row}>
        <Text style={styles.category}>{service.category}</Text>
        <Text style={styles.price}>${service.price.toFixed(2)}</Text>
      </View>
      <Text style={styles.provider}>By {service.providerName}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    color: colors.mutedText,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    color: colors.secondary,
    fontWeight: '600',
  },
  price: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 15,
  },
  provider: {
    color: colors.mutedText,
    fontSize: 13,
  },
});
