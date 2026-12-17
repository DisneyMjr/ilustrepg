/**
 * Provider-neutral contracts for a Brazilian Pix integration.
 * Concrete adapters must follow the selected provider's current API and webhook rules.
 */
export type PixPaymentStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED' | 'REFUNDED';

export interface PixCreateChargeInput {
  orderId: string;
  amountCents: string;
  currency: 'BRL';
  idempotencyKey: string;
  customer?: { name?: string; email?: string; phone?: string };
  expiresAt?: string;
}

export interface PixCreateChargeResult {
  providerPaymentId: string;
  status: 'PENDING';
  copyPaste: string;
  qrCodeImageUrl?: string;
  expiresAt?: string;
}

export interface PixWebhookEvent {
  providerEventId: string;
  providerPaymentId: string;
  orderId: string;
  amountCents: string;
  currency: 'BRL';
  status: PixPaymentStatus;
  paidAt?: string;
}

export interface PixProvider {
  createCharge(input: PixCreateChargeInput): Promise<PixCreateChargeResult>;
  getCharge(providerPaymentId: string): Promise<PixWebhookEvent>;
  verifyAndParseWebhook(
    rawBody: Uint8Array,
    headers: Record<string, string | string[] | undefined>
  ): Promise<PixWebhookEvent>;
}
