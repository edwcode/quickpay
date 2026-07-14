export type CardBrand = 'visa' | 'mastercard' | 'unknown';

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function detectCardBrand(rawNumber: string): CardBrand {
  const number = digitsOnly(rawNumber);
  if (/^4/.test(number)) {
    return 'visa';
  }
  if (/^(5[1-5]\d{0,}|2(2[2-9]\d|2[3-9]\d{2}|[3-6]\d{3}|7[01]\d{2}|720\d)\d*)/.test(number)) {
    return 'mastercard';
  }
  return 'unknown';
}

export function luhnCheck(rawNumber: string): boolean {
  const number = digitsOnly(rawNumber);
  if (number.length < 13) {
    return false;
  }
  let sum = 0;
  let shouldDouble = false;
  for (let i = number.length - 1; i >= 0; i -= 1) {
    let digit = Number(number[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function isExpiryValid(month: string, year: string): boolean {
  if (!/^\d{2}$/.test(month) || !/^\d{2}$/.test(year)) {
    return false;
  }
  const monthNum = Number(month);
  if (monthNum < 1 || monthNum > 12) {
    return false;
  }
  const fullYear = 2000 + Number(year);
  const endOfExpiryMonth = new Date(fullYear, monthNum, 0, 23, 59, 59);
  return endOfExpiryMonth.getTime() >= Date.now();
}

export function formatCardNumber(rawNumber: string): string {
  return digitsOnly(rawNumber)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

export interface CardFormValues {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  holderName: string;
}

export interface CardFormErrors {
  number?: string;
  cvc?: string;
  expiry?: string;
  holderName?: string;
}

export function validateCardForm(values: CardFormValues): CardFormErrors {
  const errors: CardFormErrors = {};
  const number = digitsOnly(values.number);

  if (number.length < 13 || number.length > 19) {
    errors.number = 'Ingresa un número de tarjeta válido';
  } else if (!luhnCheck(number)) {
    errors.number = 'El número de tarjeta no es válido';
  } else if (detectCardBrand(number) === 'unknown') {
    errors.number = 'Solo aceptamos Visa o Mastercard';
  }

  if (!isExpiryValid(values.expMonth, values.expYear)) {
    errors.expiry = 'Fecha de vencimiento inválida';
  }

  if (!/^\d{3,4}$/.test(values.cvc)) {
    errors.cvc = 'CVC inválido';
  }

  if (values.holderName.trim().length < 3) {
    errors.holderName = 'Ingresa el nombre como aparece en la tarjeta';
  }

  return errors;
}
