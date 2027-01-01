import axios from 'axios';
// eslint-disable-next-line @nx/enforce-module-boundaries
import {
  paymentCancel,
  paymentCheckout,
  paymentFindByPartnerReferenceNo,
  paymentList,
} from '../../../../api-contract/src';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { RequestConfig } from '../../../../api-contract/src/client';
import {
  OutsideOperationalHoursError,
  PaymentNotFoundError,
  PaymentRepository,
  WhatsappNumberRejectedError,
  WhatsappNumberRejectionReason,
} from '../../domain/repositories/payment';
import { SessionRepository } from '../../domain/repositories/session';
import { toPayment, toPaymentSummary } from './payment.transformer';

export class ApiPaymentRepository implements PaymentRepository {
  constructor(
    private readonly sessionRepository: SessionRepository,
    private readonly accessKey?: string
  ) {}

  private sessionRequestConfig(): Partial<RequestConfig> {
    return {
      headers: { 'X-Session-Id': this.sessionRepository.getSessionId() },
      withCredentials: false,
    };
  }

  checkout: PaymentRepository['checkout'] = ({
    customerName,
    method,
    whatsappNumber,
    diningOption,
    verificationPhoto,
  }) => {
    return paymentCheckout(
      {
        customerName,
        method,
        customerWhatsappNumber: whatsappNumber,
        diningOption,
        verificationPhoto,
      },
      this.sessionRequestConfig()
    )
      .then(({ data }) => toPayment(data))
      .catch((error) => {
        if (getErrorReason(error) === 'outside_operational_hours') {
          throw new OutsideOperationalHoursError();
        }
        const reason = toWhatsappNumberRejectionReason(error);
        if (reason) throw new WhatsappNumberRejectedError(reason);
        throw error;
      });
  };

  fetchPayment: PaymentRepository['fetchPayment'] = (reference) => {
    return paymentFindByPartnerReferenceNo(
      reference,
      this.accessKey ? { 'X-Order-Access-Key': this.accessKey } : undefined,
      this.sessionRequestConfig()
    )
      .then(({ data }) => toPayment(data))
      .catch((error) => {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          throw new PaymentNotFoundError();
        }
        throw error;
      });
  };

  fetchPayments: PaymentRepository['fetchPayments'] = ({ limit, skip }) => {
    return paymentList({ limit, skip }, this.sessionRequestConfig()).then(
      ({ data, meta }) => ({
        payments: data.map(toPaymentSummary),
        total: meta.total,
      })
    );
  };

  cancelPayment: PaymentRepository['cancelPayment'] = (reference) => {
    return paymentCancel(reference, this.sessionRequestConfig()).then(
      ({ data }) => toPayment(data)
    );
  };
}

function getErrorReason(error: unknown): string | undefined {
  if (!axios.isAxiosError(error) || error.response?.status !== 400) {
    return undefined;
  }
  return (error.response.data as { reason?: string } | undefined)?.reason;
}

function toWhatsappNumberRejectionReason(
  error: unknown
): WhatsappNumberRejectionReason | undefined {
  const reason = getErrorReason(error);
  if (reason === 'whatsapp_number_invalid') return 'invalid';
  if (reason === 'whatsapp_number_not_registered') return 'not_registered';
  return undefined;
}
