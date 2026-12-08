import { UserType } from '../../drive/payments/types/types';

export interface CreateCustomerPayload {
  customerName?: string;
  country: string;
  postalCode?: string;
  captchaToken: string;
  companyVatId?: string;
  metadata?: Record<string, string>;
}

export interface CreateCustomerWithoutAccountPayload extends CreateCustomerPayload {
  email: string;
  confirmationTokenId: string;
}

export interface CreatedCustomer {
  customerId: string;
  token: string;
}

export interface CreateSubscriptionPayload {
  customerId: string;
  priceId: string;
  token: string;
  captchaToken: string;
  currency?: string;
  promoCodeId?: string;
  gclid?: string;
}

export interface CreatePaymentIntentPayload {
  customerId: string;
  priceId: string;
  token: string;
  currency: string;
  captchaToken: string;
  promoCodeId?: string;
  gclid?: string;
}

export interface PaymentMethodVerificationPayload {
  customerId: string;
  token: string;
  paymentMethod: string;
  priceId: string;
  currency?: string;
}

export interface PaymentMethodVerification {
  intentId: string;
  verified: boolean;
  clientSecret?: string;
}

export interface GetPriceByIdPayload {
  priceId: string;
  promoCodeName?: string;
  userAddress?: string;
  currency?: string;
  postalCode?: string;
  country?: string;
}

export type Price = {
  id: string;
  currency: string;
  amount: number;
  bytes: number;
  interval: 'month' | 'year' | 'lifetime';
  decimalAmount: number;
  type: UserType;
  product: string;
  tierId?: string | null;
  planName?: string | null;
};

export type Taxes = {
  tax: number;
  decimalTax: number;
  amountWithTax: number;
  decimalAmountWithTax: number;
};

export interface GetAvailableProductsPayload {
  userType?: UserType;
  currency?: string;
}

export interface AvailableProduct {
  id: string;
  name: string;
  prices: ProductPrice[];
}

export interface GetProductPricesPayload {
  productId: string;
  currency?: string;
  country?: string;
  promoCodeName?: string;
}

export interface ProductPrice {
  id: string;
  productId: string;
  planName?: string;
  type: 'recurring' | 'one_time';
  bytes?: number;
  interval?: 'day' | 'week' | 'month' | 'year';
  intervalCount?: number;
  commitmentPlan: boolean;
  amount?: number;
  currency: string;
  minimumSeats?: number;
  maximumSeats?: number;
}

export interface ProductPriceWithTaxes extends ProductPrice {
  tax: number;
  amountWithTax?: number;
}

export type PriceWithTax = {
  price: Price;
  taxes: Taxes;
};

export interface PaymentIntentFiat {
  id: string;
  type: 'fiat';
  clientSecret: string | null;
  invoiceStatus?: string;
}

export type PaymentIntent = PaymentIntentFiat;
