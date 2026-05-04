export class PrismError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PrismError';
  }
}

export class PrismApiError extends PrismError {
  constructor(
    message: string,
    public status: number,
    public body: unknown,
  ) {
    super(message);
    this.name = 'PrismApiError';
  }
}

export class PrismAuthError extends PrismApiError {
  constructor(message: string, body: unknown) {
    super(message, 401, body);
    this.name = 'PrismAuthError';
  }
}

export class PrismNetworkError extends PrismError {
  constructor(
    message: string,
    public override cause: unknown,
  ) {
    super(message);
    this.name = 'PrismNetworkError';
  }
}
