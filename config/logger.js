import pino from 'pino';

// Configurazione logger più avanzata
const createLogger = () => {
    const isDevelopment = process.env.NODE_ENV !== 'production';
    const logLevel = process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info');

    const baseConfig = {
        level: logLevel,
        serializers: {
            error: pino.stdSerializers.err
        }
    };

    if (isDevelopment) {
        // In sviluppo usa pino-pretty per output colorato e leggibile
        return pino({
            ...baseConfig,
            transport: {
                target: 'pino-pretty',
                options: {
                    colorize: true,
                    translateTime: 'SYS:dd-mm-yyyy HH:MM:ss',
                    ignore: 'pid,hostname',
                    messageFormat: '{levelname} - {msg}'
                }
            }
        });
    } else {
        // In produzione usa JSON strutturato
        return pino({
            ...baseConfig,
            formatters: {
                level: (label) => {
                    return { level: label };
                }
            },
            timestamp: pino.stdTimeFunctions.isoTime
        });
    }
};

const logger = createLogger();

export default logger;
