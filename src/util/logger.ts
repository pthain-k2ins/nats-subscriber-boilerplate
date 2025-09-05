import winston from "winston";
import { ContextError, parseError } from "../util/error.ts";

/**
 * Truncates a stack trace
 * @param stack - The full stack trace string
 * @param maxLines - Maximum number of lines to keep (default: 10)
 * @returns Truncated stack trace
 */
const truncateStack = (stack: string | undefined, maxLines: number = 2): string | undefined => {
  if (!stack) return stack;

  const lines = stack.split("\n");
  if (lines.length <= maxLines) return stack;

  const truncatedLines = lines.slice(0, maxLines);
  return truncatedLines.join("\n") + "\n... (truncated)";
};

const extractErrorCauses = (error: ContextError): ContextError => {
  let baseError = {
    name: error.name,
    message: error.message,
    context: error.context,
  };
  // If the error is an aggregate (i.e. has an 'errors' property, add them to the base error)
  if (error instanceof AggregateError) {
    const errArray: Error[] = [];
    for (const errorItem of error.errors) {
      errArray.push(extractErrorCauses(parseError(errorItem)));
    }
    baseError = { ...baseError, context: { ...baseError.context, errorsInAggregate: errArray } };
  }
  // If the error has a cause, recursively extract it
  if (error.cause) {
    // Truncate the stack for intermediary errors (those with causes)
    return {
      ...baseError,
      stack: truncateStack(error.stack),
      cause: extractErrorCauses(parseError(error.cause)),
    };
  } else {
    // If the error does NOT have a cause, the recursive stack ends.
    // Keep the full stack trace for the innermost error.
    return {
      ...baseError,
      stack: error.stack,
    };
  }
};

const contextErrorFormat = winston.format((info) => {
  if (info instanceof Error) {
    info.error = extractErrorCauses(info);
  }
  if (info.error instanceof Error) {
    info.error = extractErrorCauses(info.error);
  }
  return info;
});

function initLogger(logLevel?: string): winston.Logger {
  const winstonLogger = winston.createLogger({
    level: logLevel ?? process.env.LOG_LEVEL ?? "info",
    defaultMeta: { requestId: crypto.randomUUID() },
    format: winston.format.combine(
      contextErrorFormat(),
      winston.format.timestamp({
        format: "YYYY-MM-DD HH:mm:ss",
      }),
      winston.format.prettyPrint(),
      //winston.format.json(),
    ),
    handleExceptions: true,
    handleRejections: true,
    transports: [new winston.transports.Console()],
  });
  return winstonLogger;
}

export { initLogger };
