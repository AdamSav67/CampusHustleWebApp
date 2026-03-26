import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export function StarRating({
  value,
  onChange,
  readonly = false,
}: {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
}) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = value >= star;
        return (
          <Pressable
            key={star}
            disabled={readonly}
            onPress={() => onChange?.(star)}
            style={styles.starButton}
          >
            <Text style={[styles.star, active ? styles.active : styles.inactive]}>*</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starButton: {
    paddingRight: 3,
  },
  star: {
    fontSize: 22,
  },
  active: {
    color: '#F59E0B',
  },
  inactive: {
    color: colors.border,
  },
});
