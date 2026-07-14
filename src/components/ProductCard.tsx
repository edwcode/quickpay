import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../theme';
import { formatCOP } from '../utils/currency';
import { Product } from '../types/domain';

interface Props {
  product: Product;
  quantityInCart: number;
  onAdd: () => void;
  onRemove: () => void;
}

export function ProductCard({ product, quantityInCart, onAdd, onRemove }: Props) {
  const outOfStock = product.stock === 0;

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.imageUrl }} style={styles.image} resizeMode="cover" />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {product.description}
        </Text>
        <Text style={styles.price}>{formatCOP(product.priceInCents)}</Text>
        <Text style={styles.stock}>{outOfStock ? 'Agotado' : `${product.stock} disponibles`}</Text>

        {quantityInCart === 0 ? (
          <Pressable
            style={[styles.addButton, outOfStock && styles.addButtonDisabled]}
            onPress={onAdd}
            disabled={outOfStock}
            accessibilityRole="button"
          >
            <Text style={styles.addButtonText}>Agregar</Text>
          </Pressable>
        ) : (
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepperButton}
              onPress={onRemove}
              accessibilityRole="button"
              accessibilityLabel={`Quitar una unidad de ${product.name}`}
            >
              <Text style={styles.stepperSymbol}>–</Text>
            </Pressable>
            <Text style={styles.stepperValue}>{quantityInCart}</Text>
            <Pressable
              style={[styles.stepperButton, quantityInCart >= product.stock && styles.addButtonDisabled]}
              onPress={onAdd}
              disabled={quantityInCart >= product.stock}
              accessibilityRole="button"
              accessibilityLabel={`Agregar una unidad de ${product.name}`}
            >
              <Text style={styles.stepperSymbol}>+</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    margin: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: colors.surfaceAlt,
  },
  body: {
    padding: spacing.md,
  },
  name: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
    minHeight: 30,
  },
  price: {
    ...typography.subtitle,
    color: colors.accent,
    marginTop: spacing.sm,
  },
  stock: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  addButton: {
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  addButtonDisabled: {
    opacity: 0.4,
  },
  addButtonText: {
    color: colors.background,
    fontWeight: '700',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperSymbol: {
    color: colors.background,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 20,
  },
  stepperValue: {
    ...typography.body,
    color: colors.text,
    fontWeight: '700',
  },
});
