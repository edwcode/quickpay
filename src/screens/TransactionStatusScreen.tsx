import { CommonActions } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { PrimaryButton } from '../components/PrimaryButton';
import { clearCart } from '../features/cart/cartSlice';
import { resetCheckout } from '../features/checkout/checkoutSlice';
import { RootStackParamList } from '../navigation/types';
import { colors, radii, spacing, typography } from '../theme';
import { formatCOP } from '../utils/currency';

type Props = NativeStackScreenProps<RootStackParamList, 'TransactionStatus'>;

const STATUS_COPY = {
  APPROVED: {
    heading: '¡Pago aprobado!',
    message: 'Tu pedido fue confirmado y ya está en preparación.',
    color: colors.success,
  },
  DECLINED: {
    heading: 'Pago rechazado',
    message: 'El banco no aprobó la transacción. Intenta con otra tarjeta.',
    color: colors.danger,
  },
  ERROR: {
    heading: 'No pudimos completar el pago',
    message: 'Ocurrió un problema con la pasarela de pagos. Intenta de nuevo.',
    color: colors.warning,
  },
  PENDING: {
    heading: 'Pago en proceso',
    message: 'Estamos confirmando tu pago con el banco.',
    color: colors.warning,
  },
};

export function TransactionStatusScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const transaction = useAppSelector((state) => state.checkout.lastTransaction);

  const copy = STATUS_COPY[transaction?.status ?? 'ERROR'];

  function handleBackToStore() {
    dispatch(clearCart());
    dispatch(resetCheckout());
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      }),
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl }]}
    >
      <View style={[styles.badge, { backgroundColor: copy.color }]}>
        <Text style={styles.badgeText}>{transaction?.status ?? 'ERROR'}</Text>
      </View>

      <Text style={styles.heading}>{copy.heading}</Text>
      <Text style={styles.message}>{transaction?.declineReason ?? copy.message}</Text>

      {transaction && (
        <View style={styles.card}>
          <Row label="Referencia" value={transaction.reference} />
          <Row label="Total" value={formatCOP(transaction.amountInCents)} />
          <Row label="Correo" value={transaction.customerEmail} />
          {transaction.cardLastFour && (
            <Row label="Tarjeta" value={`${transaction.cardBrand ?? ''} •••• ${transaction.cardLastFour}`} />
          )}
          {transaction.items.map((item) => (
            <Row
              key={item.productId}
              label={`${item.quantity} × ${item.productName}`}
              value={formatCOP(item.unitPriceInCents * item.quantity)}
            />
          ))}
        </View>
      )}

      <PrimaryButton label="Volver a la tienda" onPress={handleBackToStore} style={styles.button} />
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    marginBottom: spacing.lg,
  },
  badgeText: {
    ...typography.caption,
    color: colors.background,
    fontWeight: '700',
  },
  heading: {
    ...typography.title,
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  card: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  rowLabel: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
    marginRight: spacing.sm,
  },
  rowValue: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  button: {
    width: '100%',
  },
});
