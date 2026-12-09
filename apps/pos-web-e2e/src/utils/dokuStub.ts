export const isDokuStubConfigured = Boolean(process.env['DOKU_STUB_URL']);

export async function markPaid(partnerReferenceNo: string): Promise<void> {
  const dokuStubUrl = process.env['DOKU_STUB_URL'];
  if (!dokuStubUrl) {
    throw new Error('DOKU_STUB_URL must be set to mark a payment paid');
  }
  const response = await fetch(`${dokuStubUrl}/_stub/pay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ partnerReferenceNo }),
  });
  if (!response.ok) {
    throw new Error(
      `POST /_stub/pay failed: ${response.status} ${await response.text()}`
    );
  }
}
