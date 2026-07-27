type LogLevel = 'info' | 'warn' | 'error';

const writeLog = (
  level: LogLevel,
  message: string,
  context?: Record<string, unknown>,
): void => {
  const timestamp = new Date().toISOString();
  const payload = context ? ` ${JSON.stringify(context)}` : '';
  const line = `[${timestamp}] [${level.toUpperCase()}] ${message}${payload}`;

  if (level === 'error') {
    console.error(line);
    return;
  }

  if (level === 'warn') {
    console.warn(line);
    return;
  }

  console.info(line);
};

export const logger = {
  info: (message: string, context?: Record<string, unknown>): void => {
    writeLog('info', message, context);
  },
  warn: (message: string, context?: Record<string, unknown>): void => {
    writeLog('warn', message, context);
  },
  error: (message: string, context?: Record<string, unknown>): void => {
    writeLog('error', message, context);
  },
};
