import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';
import { formatCOP } from '../utils/currency';
import { CardBrand } from '../utils/cardValidation';
import { CartLineWithProduct } from '../features/cart/selectors';
import { CardBrandIcon } from './CardBrandIcon';
import { FormField } from './FormField';
import { PrimaryButton } from './PrimaryButton';

interface Props {
  lines: CartLineWithProduct[];
  subtotalInCents: number;
  taxInCents: number;
  totalInCents: number;
  cardBrand: CardBrand;
  cardLastFour: string;
  loading: boolean;
  onConfirm: (customerEmail: string) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function PaymentSummary({
  lines,
  subtotalInCents,
  taxInCents,
  totalInCents,
  cardBrand,
  cardLastFour,
  loading,
  onConfirm,
}: Props) {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);

  const emailError = useMemo(() => {
    if (!touched) return undefined;
    return EMAIL_PATTERN.test(email) ? undefined : 'Ingresa un correo válido';
  }, [email, touched]);

  function handleConfirm() {
    setTouched(true);
    if (EMAIL_PATTERN.test(email)) {
      onConfirm(email);
    }
  }

  return (
    <View>
      {lines.map((line) => (
        <View key={line.product.id} style={styles.lineRow}>
          <Text style={styles.lineName} numberOfLines={1}>
            {line.quantity} × {line.product.name}
          </Text>
          <Text style={styles.lineAmount}>{formatCOP(line.subtotalInCents)}</Text>
        </View>
      ))}

      <View style={styles.divider} />

      <View style={styles.lineRow}>
        <Text style={styles.lineName}>Subtotal</Text>
        <Text style={styles.lineAmount}>{formatCOP(subtotalInCents)}</Text>
      </View>

      <View style={styles.lineRow}>
        <Text style={styles.lineName}>IVA (19%)</Text>
        <Text style={styles.lineAmount}>{formatCOP(taxInCents)}</Text>
      </View>

      <View style={styles.lineRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalAmount}>{formatCOP(totalInCents)}</Text>
      </View>

      <View style={styles.cardRow}>
        <CardBrandIcon brand={cardBrand} />
        <Text style={styles.cardText}>Tarjeta terminada en {cardLastFour}</Text>
      </View>

      <FormField
        testID="customer-email-input"
        label="Correo para el comprobante"
        value={email}
        onChangeText={setEmail}
        onBlur={() => setTouched(true)}
        placeholder="tucorreo@ejemplo.com"
        keyboardType="email-address"
        error={emailError}
      />

      <PrimaryButton label="Confirmar pago" onPress={handleConfirm} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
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
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  totalLabel: {
    ...typography.subtitle,
    color: colors.text,
  },
  totalAmount: {
    ...typography.subtitle,
    color: colors.accent,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  cardText: {
    ...typography.body,
    color: colors.textMuted,
  },
});
