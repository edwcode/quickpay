import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../theme';
import {
  CardFormErrors,
  CardFormValues,
  detectCardBrand,
  formatCardNumber,
  validateCardForm,
} from '../utils/cardValidation';
import { CardBrandIcon } from './CardBrandIcon';
import { FormField } from './FormField';
import { PrimaryButton } from './PrimaryButton';

interface Props {
  onSubmit: (values: CardFormValues) => void;
}

const emptyValues: CardFormValues = {
  number: '',
  cvc: '',
  expMonth: '',
  expYear: '',
  holderName: '',
};

export function CardForm({ onSubmit }: Props) {
  const [values, setValues] = useState<CardFormValues>(emptyValues);
  const [errors, setErrors] = useState<CardFormErrors>({});

  const brand = useMemo(() => detectCardBrand(values.number), [values.number]);

  function handleSubmit() {
    const validationErrors = validateCardForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      onSubmit({ ...values, number: values.number.replace(/\D/g, '') });
    }
  }

  return (
    <View>
      <FormField
        testID="card-number-input"
        label="Número de tarjeta"
        value={formatCardNumber(values.number)}
        onChangeText={(text) => setValues((prev) => ({ ...prev, number: text }))}
        placeholder="4242 4242 4242 4242"
        keyboardType="number-pad"
        maxLength={19}
        error={errors.number}
        rightAdornment={<CardBrandIcon brand={brand} />}
      />
      <FormField
        testID="card-holder-input"
        label="Nombre del titular"
        value={values.holderName}
        onChangeText={(text) => setValues((prev) => ({ ...prev, holderName: text }))}
        placeholder="Como aparece en la tarjeta"
        error={errors.holderName}
      />
      <View style={styles.row}>
        <View style={styles.rowItem}>
          <FormField
            testID="card-expiry-month-input"
            label="Mes (MM)"
            value={values.expMonth}
            onChangeText={(text) => setValues((prev) => ({ ...prev, expMonth: text.replace(/\D/g, '').slice(0, 2) }))}
            placeholder="12"
            keyboardType="number-pad"
            maxLength={2}
            error={errors.expiry}
          />
        </View>
        <View style={styles.rowItem}>
          <FormField
            testID="card-expiry-year-input"
            label="Año (AA)"
            value={values.expYear}
            onChangeText={(text) => setValues((prev) => ({ ...prev, expYear: text.replace(/\D/g, '').slice(0, 2) }))}
            placeholder="29"
            keyboardType="number-pad"
            maxLength={2}
          />
        </View>
        <View style={styles.rowItem}>
          <FormField
            testID="card-cvc-input"
            label="CVC"
            value={values.cvc}
            onChangeText={(text) => setValues((prev) => ({ ...prev, cvc: text.replace(/\D/g, '').slice(0, 3) }))}
            placeholder="123"
            keyboardType="number-pad"
            maxLength={3}
            secureTextEntry
            error={errors.cvc}
          />
        </View>
      </View>
      <PrimaryButton label="Continuar" onPress={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  rowItem: {
    flex: 1,
  },
});
