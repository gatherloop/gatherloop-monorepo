export const isFonnteStubConfigured = Boolean(process.env['FONNTE_STUB_URL']);

// cmd/fonntestub reports a number ending in these digits as not_registered,
// and everything else as registered (docs/prd-order-whatsapp-number-validation.md phase 8).
export const NOT_REGISTERED_WHATSAPP_NUMBER = '081200000000';

export async function getValidateCallCount(
  normalizedWhatsappNumber: string
): Promise<number> {
  const fonnteStubUrl = process.env['FONNTE_STUB_URL'];
  if (!fonnteStubUrl) {
    throw new Error('FONNTE_STUB_URL must be set to read stub call counts');
  }
  const response = await fetch(
    `${fonnteStubUrl}/_stub/calls/${normalizedWhatsappNumber}`
  );
  if (!response.ok) {
    throw new Error(
      `GET /_stub/calls/${normalizedWhatsappNumber} failed: ${response.status} ${await response.text()}`
    );
  }
  const { calls } = (await response.json()) as { calls: number };
  return calls;
}
