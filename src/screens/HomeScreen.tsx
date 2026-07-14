import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { ProductCard } from '../components/ProductCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { addOne, removeOne } from '../features/cart/cartSlice';
import { selectCartItemCount, selectCartTotalInCents } from '../features/cart/selectors';
import { fetchProducts } from '../features/products/productsSlice';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';
import { formatCOP } from '../utils/currency';
import { Product } from '../types/domain';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { items, status, error } = useAppSelector((state) => state.products);
  const cartLines = useAppSelector((state) => state.cart.lines);
  const itemCount = useAppSelector(selectCartItemCount);
  const totalInCents = useAppSelector(selectCartTotalInCents);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  function quantityFor(productId: string): number {
    return cartLines.find((line) => line.productId === productId)?.quantity ?? 0;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Nova Store</Text>
        <Text style={styles.subtitle}>Tecnología para tu día a día</Text>
      </View>

      {status === 'loading' && items.length === 0 && (
        <ActivityIndicator style={styles.loader} color={colors.accent} size="large" />
      )}

      {status === 'failed' && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      <FlatList
        data={items}
        keyExtractor={(item: Product) => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            quantityInCart={quantityFor(item.id)}
            onAdd={() => dispatch(addOne(item.id))}
            onRemove={() => dispatch(removeOne(item.id))}
          />
        )}
      />

      {itemCount > 0 && (
        <View style={[styles.cartBar, { paddingBottom: insets.bottom + spacing.md }]}>
          <View>
            <Text style={styles.cartBarLabel}>{itemCount} artículo(s)</Text>
            <Text style={styles.cartBarTotal}>{formatCOP(totalInCents)}</Text>
          </View>
          <PrimaryButton
            label="Ir a pagar"
            onPress={() => navigation.navigate('Checkout')}
            style={styles.cartBarButton}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  errorText: {
    ...typography.body,
    color: colors.danger,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  list: {
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  cartBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  cartBarLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  cartBarTotal: {
    ...typography.subtitle,
    color: colors.text,
  },
  cartBarButton: {
    paddingHorizontal: spacing.xl,
    minHeight: 44,
  },
});
