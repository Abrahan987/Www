// src/utils/Logger.js
import { config } from '../core/Config.js';

const levels = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3
};

const currentLevel = levels[config.logging.level];

const log = (level, message, ...args) => {
    if (config.logging.enabled && levels[level] >= currentLevel) {
        const timestamp = new Date().toISOString();
        let formattedMessage;

        switch (level) {
            case 'info':
                formattedMessage = `\x1b[32m[${timestamp}] [INFO]\x1b[0m ${message}`; // Green
                break;
            case 'warn':
                formattedMessage = `\x1b[33m[${timestamp}] [WARN]\x1b[0m ${message}`; // Yellow
                break;
            case 'error':
                formattedMessage = `\x1b[31m[${timestamp}] [ERROR]\x1b[0m ${message}`; // Red
                break;
            case 'debug':
            default:
                formattedMessage = `\x1b[34m[${timestamp}] [DEBUG]\x1b[0m ${message}`; // Blue
                break;
        }

        console.log(formattedMessage, ...args);
    }
};

export const Logger = {
    debug: (message, ...args) => log('debug', message, ...args),
    info: (message, ...args) => log('info', message, ...args),
    warn: (message, ...args) => log('warn', message, ...args),
    error: (message, ...args) => log('error', message, ...args)
};
