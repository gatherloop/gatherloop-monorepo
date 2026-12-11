const configuredWhatsappNumber = process.env['E2E_WHATSAPP_NUMBER'];

export const isWhatsappNumberConfigured = Boolean(configuredWhatsappNumber);

export const whatsappNumberMissingReason =
  "Needs E2E_WHATSAPP_NUMBER: checkout requires a number the target API's Fonnte reports as registered";

export const e2eWhatsappNumber = configuredWhatsappNumber ?? '081234567890';
