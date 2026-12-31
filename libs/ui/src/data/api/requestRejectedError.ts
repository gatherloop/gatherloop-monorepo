import axios from 'axios';
import { RequestRejectedError } from '../../domain';

export function throwRejection(error: unknown): never {
  if (axios.isAxiosError(error) && error.response?.status === 400) {
    const message = (error.response.data as { message?: string } | undefined)
      ?.message;
    if (message) {
      throw new RequestRejectedError(
        message.charAt(0).toUpperCase() + message.slice(1)
      );
    }
  }
  throw error;
}
