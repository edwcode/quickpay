import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { Backdrop } from '../components/Backdrop';
import { CardForm } from '../components/CardForm';
import { PaymentSummary } from '../components/PaymentSummary';
import { PrimaryButton } from '../components/PrimaryButton';
import { useToast } from '../components/ToastProvider';
import {
  selectCartDetails,
  selectCartSubtotalInCents,
  selectCartTaxInCents,
  selectCartTotalInCents,
} from '../features/cart/selectors';
import { submitPayment } from '../features/checkout/checkoutSlice';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';
import { detectCardBrand, CardFormValues } from '../utils/cardValidation';
import { formatCOP } from '../utils/currency';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

type SheetStep = 'none' | 'card' | 'summary';

export function CheckoutScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();

  const lines = useAppSelector(selectCartDetails);
  const subtotalInCents = useAppSelector(selectCartSubtotalInCents);
  const taxInCents = useAppSelector(selectCartTaxInCents);
  const totalInCents = useAppSelector(selectCartTotalInCents);
  const checkoutStatus = useAppSelector((state) => state.checkout.status);

  const [sheet, setSheet] = useState<SheetStep>('none');
  const [cardValues, setCardValues] = useState<CardFormValues | null>(null);

  function handleCardSubmitted(values: CardFormValues) {
    setCardValues(values);
    setSheet('summary');
  }

  async function handleConfirmPayment(customerEmail: string) {
    if (!cardValues || lines.length === 0) {
      return;
    }

    const result = await dispatch(
      submitPayment({
        items: lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
        customerEmail,
        card: cardValues,
      }),
    );

    if (submitPayment.fulfilled.match(result)) {
      setSheet('none');
      setCardValues(null);
      navigation.replace('TransactionStatus');
      return;
    }

    // never made it to the gateway (bad request or network down) -> toast, stay here
    showToast(result.payload ?? 'No pudimos procesar el pago');
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Volver a la tienda"
        >
          <Text style={styles.backLabel}>‹ Seguir comprando</Text>
        </Pressable>
        <Text style={styles.title}>Tu pedido</Text>
      </View>

      <FlatList
        data={lines}
        keyExtractor={(line) => line.product.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.line}>
            <Text style={styles.lineName}>
              {item.quantity} × {item.product.name}
            </Text>
            <Text style={styles.lineAmount}>{formatCOP(item.subtotalInCents)}</Text>
          </View>
        )}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryAmount}>{formatCOP(subtotalInCents)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>IVA (19%)</Text>
          <Text style={styles.summaryAmount}>{formatCOP(taxInCents)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total a pagar</Text>
          <Text style={styles.totalAmount}>{formatCOP(totalInCents)}</Text>
        </View>
        <PrimaryButton label="Pagar con tarjeta de crédito" onPress={() => setSheet('card')} />
      </View>

      <Backdrop visible={sheet === 'card'} title="Datos de tu tarjeta" onClose={() => setSheet('none')}>
        <CardForm onSubmit={handleCardSubmitted} />
      </Backdrop>

      <Backdrop visible={sheet === 'summary'} title="Confirma tu pago" onClose={() => setSheet('card')}>
        <PaymentSummary
          lines={lines}
          subtotalInCents={subtotalInCents}
          taxInCents={taxInCents}
          totalInCents={totalInCents}
          cardBrand={cardValues ? detectCardBrand(cardValues.number) : 'unknown'}
          cardLastFour={cardValues ? cardValues.number.slice(-4) : ''}
          loading={checkoutStatus === 'submitting'}
          onConfirm={handleConfirmPayment}
        />
      </Backdrop>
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
  },
  backLabel: {
    ...typography.body,
    color: colors.accent,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  lineName: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
    marginRight: spacing.sm,
  },
  lineAmount: {
    ...typography.body,
    color: colors.text,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  summaryLabel: {
    ...typography.body,
    color: colors.textMuted,
  },
  summaryAmount: {
    ...typography.body,
    color: colors.text,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  totalLabel: {
    ...typography.subtitle,
    color: colors.text,
  },
  totalAmount: {
    ...typography.subtitle,
    color: colors.accent,
  },
});
