export class RequestRejectedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RequestRejectedError';
  }
}

export const getRejectionMessage = (error: unknown, fallback: string): string =>
  error instanceof RequestRejectedError ? error.message : fallback;
