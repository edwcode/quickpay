import {
  detectCardBrand,
  formatCardNumber,
  isExpiryValid,
  luhnCheck,
  validateCardForm,
} from '../cardValidation';

describe('detectCardBrand', () => {
  it('detects Visa numbers', () => {
    expect(detectCardBrand('4242424242424242')).toBe('visa');
  });

  it('detects Mastercard numbers', () => {
    expect(detectCardBrand('5555555555554444')).toBe('mastercard');
  });

  it('falls back to unknown for other numbers', () => {
    expect(detectCardBrand('340000000000009')).toBe('unknown');
  });
});

describe('luhnCheck', () => {
  it('accepts a valid card number', () => {
    expect(luhnCheck('4242424242424242')).toBe(true);
  });

  it('rejects an invalid card number', () => {
    expect(luhnCheck('4242424242424241')).toBe(false);
  });

  it('rejects numbers that are too short', () => {
    expect(luhnCheck('4242')).toBe(false);
  });
});

describe('isExpiryValid', () => {
  it('rejects malformed input', () => {
    expect(isExpiryValid('1', '29')).toBe(false);
    expect(isExpiryValid('13', '29')).toBe(false);
  });

  it('rejects a date in the past', () => {
    expect(isExpiryValid('01', '20')).toBe(false);
  });

  it('accepts a date far in the future', () => {
    expect(isExpiryValid('12', '99')).toBe(true);
  });
});

describe('formatCardNumber', () => {
  it('groups digits in blocks of four', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
  });

  it('strips non digit characters first', () => {
    expect(formatCardNumber('4242-4242-4242-4242')).toBe('4242 4242 4242 4242');
  });
});

describe('validateCardForm', () => {
  const validValues = {
    number: '4242424242424242',
    cvc: '123',
    expMonth: '12',
    expYear: '29',
    holderName: 'Jane Doe',
  };

  it('returns no errors for a valid form', () => {
    expect(validateCardForm(validValues)).toEqual({});
  });

  it('flags an invalid card number', () => {
    const errors = validateCardForm({ ...validValues, number: '123' });
    expect(errors.number).toBeDefined();
  });

  it('flags a failed luhn check', () => {
    const errors = validateCardForm({ ...validValues, number: '4242424242424241' });
    expect(errors.number).toBeDefined();
  });

  it('flags an unsupported brand', () => {
    const errors = validateCardForm({ ...validValues, number: '340000000000009' });
    expect(errors.number).toBeDefined();
  });

  it('flags an invalid expiry date', () => {
    const errors = validateCardForm({ ...validValues, expMonth: '13' });
    expect(errors.expiry).toBeDefined();
  });

  it('flags an invalid cvc', () => {
    const errors = validateCardForm({ ...validValues, cvc: '1' });
    expect(errors.cvc).toBeDefined();
  });

  it('flags a missing holder name', () => {
    const errors = validateCardForm({ ...validValues, holderName: 'Jo' });
    expect(errors.holderName).toBeDefined();
  });
});
