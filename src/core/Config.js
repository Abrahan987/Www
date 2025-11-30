// src/core/Config.js

export const config = {
    // General settings
    enabled: true,

    // Concurrency control settings
    concurrency: {
        enabled: true,
        limitFactor: 2.5 // Multiplier for CPU cores
    },

    // Optimizer settings
    optimizers: {
        promise: {
            enabled: true
        },
        timer: {
            enabled: true,
            minTimeoutDelay: 8, // Minimum delay for setTimeout in ms
            minIntervalDelay: 40 // Minimum delay for setInterval in ms
        },
        event: {
            enabled: true,
            cacheMaxAge: 400 // Max age for event cache in ms
        }
    },

    // Cache settings
    cache: {
        initialSizeFactor: 25, // Factor to determine initial cache size from memory
        maxSize: 8000,
        minSize: 200,
        maxAge: 35000, // Default max age for cache entries in ms
        hitRateThreshold: {
            high: 0.65, // Hit rate above which to increase cache size
            low: 0.25   // Hit rate below which to decrease cache size
        }
    },

    // Performance monitoring settings
    performance: {
        slowOperationThreshold: 800 // Threshold for a slow operation in ms
    },

    // Maintenance cycle settings
    maintenance: {
        interval: 25000 // Interval for maintenance cycle in ms
    },

    // Logging settings
    logging: {
        enabled: true,
        level: 'info' // 'debug', 'info', 'warn', 'error'
    }
};
