class ContextError extends Error {
  public readonly context?: Record<string, unknown>;

  constructor(message: string, options?: { cause?: Error; context?: Record<string, unknown> }) {
    super(message, options);
    this.context = options?.context;
  }
}

function parseError(value: unknown): ContextError {
  if (value instanceof Error) {
    return value;
  } else {
    return new Error(
      `An object or primitive was thrown that was NOT an error: ${JSON.stringify(value)}`,
    );
  }
}

export { parseError, ContextError };
