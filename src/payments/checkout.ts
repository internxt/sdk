import { CreatedSubscriptionData } from '../drive/payments/types/types';
import { ApiSecurity, ApiUrl, AppDetails } from '../shared';
import { basicHeaders, headersWithToken } from '../shared/headers';
import { HttpClient } from '../shared/http/client';
import {
  AvailableProduct,
  CreateCustomerPayload,
  CreateCustomerWithoutAccountPayload,
  CreatedCustomer,
  CreatePaymentIntentPayload,
  CreateSubscriptionPayload,
  GetAvailableProductsPayload,
  GetPriceByIdPayload,
  GetProductPricesPayload,
  PaymentIntent,
  PriceWithTax,
  ProductPriceWithTaxes,
} from './types';

export class Checkout {
  private readonly client: HttpClient;
  private readonly appDetails: AppDetails;
  private readonly apiSecurity: ApiSecurity;

  public static client(apiUrl: ApiUrl, appDetails: AppDetails, apiSecurity: ApiSecurity) {
    return new Checkout(apiUrl, appDetails, apiSecurity);
  }

  private constructor(apiUrl: ApiUrl, appDetails: AppDetails, apiSecurity: ApiSecurity) {
    this.client = HttpClient.create(apiUrl, apiSecurity.unauthorizedCallback, apiSecurity.retryOptions);
    this.appDetails = appDetails;
    this.apiSecurity = apiSecurity;
  }

  /**
   * @description Creates a customer or gets the existing one if it already exists
   * @param country - The country of the customer
   * @param captchaToken - The captcha token to verify the call
   * @param customerName - The name of the customer (optional)
   * @param postalCode - The postal code of the customer (optional)
   * @param companyVatId - The VAT ID of the company (optional)
   * @param metadata - Additional metadata to attach to the customer (optional)
   * @returns The customer ID and the user token used to create a subscription or payment intent
   */
  public createCustomer({
    customerName,
    postalCode,
    country,
    captchaToken,
    companyVatId,
    metadata,
  }: CreateCustomerPayload): Promise<CreatedCustomer> {
    return this.client.post(
      '/checkout/customer',
      {
        customerName,
        country,
        postalCode,
        captchaToken,
        companyVatId,
        metadata,
      },
      this.authHeaders(),
    );
  }

  /**
   * @description Creates a customer, or gets the existing one, for someone who does not have a Drive account yet.
   * The request is sent without the user authorization header; the Drive account is created once the payment succeeds.
   * @param email - The email of the customer, used later to create the Drive account
   * @param confirmationTokenId - The ID of the Stripe ConfirmationToken created with the payment details
   * @param country - The country of the customer
   * @param captchaToken - The captcha token to verify the call
   * @param customerName - The name of the customer (optional)
   * @param postalCode - The postal code of the customer (optional)
   * @param companyVatId - The VAT ID of the company (optional)
   * @param metadata - Additional metadata to attach to the customer (optional)
   * @returns The customer ID and the user token used to create a subscription or payment intent
   */
  public createCustomerWithoutAccount({
    email,
    confirmationTokenId,
    customerName,
    postalCode,
    country,
    captchaToken,
    companyVatId,
    metadata,
  }: CreateCustomerWithoutAccountPayload): Promise<CreatedCustomer> {
    return this.client.post(
      '/checkout/customer',
      {
        email,
        confirmationTokenId,
        customerName,
        country,
        postalCode,
        captchaToken,
        companyVatId,
        metadata,
      },
      this.headers(),
    );
  }

  /**
   * @description Creates a subscription for a given customer
   * @param customerId - The ID of the customer
   * @param priceId - The ID of the price
   * @param token - The token used to authenticate the customer
   * @param currency - The currency of the subscription (optional)
   * @param promoCodeId - The ID of the promo code (optional)
   * @param gclid - The Google Click ID for tracking purposes (optional)
   * @returns The created subscription data:
   * - `type`: The type of the subscription (setup or payment)
   * - `clientSecret`: The client secret for the subscription to be used with Stripe Elements
   * - `subscriptionId`: The ID of the subscription (optional)
   * - `paymentIntentId`: The ID of the payment intent (optional)
   */
  public createSubscription({
    customerId,
    priceId,
    token,
    currency,
    captchaToken,
    promoCodeId,
    gclid,
  }: CreateSubscriptionPayload): Promise<CreatedSubscriptionData> {
    return this.client.post(
      '/checkout/subscription',
      {
        customerId,
        priceId,
        token,
        currency,
        captchaToken,
        promoCodeId,
        gclid,
      },
      this.authHeaders(),
    );
  }

  /**
   * @description Creates a payment intent for a given customer
   * @param customerId - The ID of the customer
   * @param priceId - The ID of the price
   * @param token - The token used to authenticate the customer
   * @param currency - The currency of the payment intent (optional)
   * @param promoCodeId - The ID of the promo code (optional)
   * @param gclid - The Google Click ID for tracking purposes (optional)
   * @returns The created invoice data:
   * - `clientSecret`: The client secret for the invoice to be used with Stripe Elements
   * - `id`: The ID of the invoice
   * - `invoiceStatus`: The status of the invoice (only when the status is 'paid')
   * - `type`: The type of the payment, always 'fiat'
   */
  public createPaymentIntent({
    customerId,
    priceId,
    token,
    currency,
    captchaToken,
    promoCodeId,
    gclid,
  }: CreatePaymentIntentPayload): Promise<PaymentIntent> {
    return this.client.post(
      '/checkout/payment-intent',
      {
        customerId,
        priceId,
        token,
        currency,
        captchaToken,
        promoCodeId,
        gclid,
      },
      this.authHeaders(),
    );
  }

  /**
   * @description Fetch a requested price by its ID and its tax rate
   * @param priceId - The ID of the price
   * @param promoCodeName - The name of the promo code (optional)
   * @param currency - The currency of the price (optional)
   * @returns The price object containing the details of the requested price
   */
  public getPriceById({
    priceId,
    promoCodeName,
    userAddress,
    currency,
    postalCode,
    country,
  }: GetPriceByIdPayload): Promise<PriceWithTax> {
    const query = new URLSearchParams();
    query.set('priceId', priceId);
    if (promoCodeName !== undefined) query.set('promoCodeName', promoCodeName);
    if (userAddress !== undefined) query.set('userAddress', userAddress);
    if (currency !== undefined) query.set('currency', currency);
    if (postalCode !== undefined) query.set('postalCode', postalCode);
    if (country !== undefined) query.set('country', country);
    return this.client.get<PriceWithTax>(`/checkout/price-by-id?${query.toString()}`, this.headers());
  }

  /**
   * @description Fetch the plans available for purchase with their prices. It does not need the user to be signed in
   * @param userType - Only return the plans of this user type (optional)
   * @param currency - The currency of the amounts, in lower case (optional). Prices not offered in it come in their base currency
   * @returns The id, name and prices of each plan. Plans without prices are not returned
   */
  public getAvailableProducts({ userType, currency }: GetAvailableProductsPayload = {}): Promise<AvailableProduct[]> {
    const query = new URLSearchParams();
    if (userType !== undefined) query.set('type', userType);
    if (currency !== undefined) query.set('currency', currency);
    return this.client.get<AvailableProduct[]>(`/products/available?${query.toString()}`, this.headers());
  }

  /**
   * @description Fetch every price of a plan, one per billing term, with the final amount to pay. It does not need the user to be signed in
   * @param productId - The ID of the plan
   * @param currency - The currency of the amounts, in lower case (optional). Prices not offered in it come in their base currency
   * @param country - The two-letter country of the buyer, used to add its taxes (optional)
   * @param promoCodeName - A promo code to discount from every price (optional)
   * @returns The prices of the plan, each with its tax and its final amount with the discount and taxes applied
   */
  public getProductPrices({
    productId,
    currency,
    country,
    promoCodeName,
  }: GetProductPricesPayload): Promise<ProductPriceWithTaxes[]> {
    const query = new URLSearchParams();
    if (currency !== undefined) query.set('currency', currency);
    if (country !== undefined) query.set('country', country);
    if (promoCodeName !== undefined) query.set('promoCodeName', promoCodeName);
    return this.client.get<ProductPriceWithTaxes[]>(
      `/products/${productId}/prices?${query.toString()}`,
      this.headers(),
    );
  }

  /**
   * Returns the needed headers with authorization header for the module requests
   * @private
   */
  private authHeaders() {
    return headersWithToken({
      clientName: this.appDetails.clientName,
      clientVersion: this.appDetails.clientVersion,
      token: this.apiSecurity.token,
      workspaceToken: this.apiSecurity.workspaceToken,
      desktopToken: this.appDetails.desktopHeader,
    });
  }

  /**
   * Returns the basic needed headers for the module requests
   * @private
   */
  private headers() {
    const customHeaders: Record<string, string> = {
      ...(this.appDetails.customHeaders ?? {}),
    };
    return basicHeaders({
      clientName: this.appDetails.clientName,
      clientVersion: this.appDetails.clientVersion,
      customHeaders,
    });
  }
}
