import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CardBrand } from '../utils/cardValidation';

interface Props {
  brand: CardBrand;
}

export function CardBrandIcon({ brand }: Props) {
  if (brand === 'visa') {
    return (
      <View style={[styles.badge, styles.visaBadge]}>
        <Text style={styles.visaText}>VISA</Text>
      </View>
    );
  }

  if (brand === 'mastercard') {
    return (
      <View style={styles.badge}>
        <View style={styles.mastercardCircles}>
          <View style={[styles.circle, styles.circleRed]} />
          <View style={[styles.circle, styles.circleYellow]} />
        </View>
      </View>
    );
  }

  return <View style={styles.badge} />;
}

const styles = StyleSheet.create({
  badge: {
    width: 46,
    height: 30,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visaBadge: {
    backgroundColor: '#1A1F71',
  },
  visaText: {
    color: '#FFFFFF',
    fontStyle: 'italic',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  mastercardCircles: {
    flexDirection: 'row',
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  circleRed: {
    backgroundColor: '#EB001B',
    marginRight: -8,
  },
  circleYellow: {
    backgroundColor: '#F79E1B',
    opacity: 0.85,
  },
});
