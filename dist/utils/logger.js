const writeLog = (level, message, context) => {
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
    info: (message, context) => {
        writeLog('info', message, context);
    },
    warn: (message, context) => {
        writeLog('warn', message, context);
    },
    error: (message, context) => {
        writeLog('error', message, context);
    },
};
//# sourceMappingURL=logger.js.map