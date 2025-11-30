import { config } from '../core/Config.js';

export class TimerOptimizer {
    constructor() {
        this.originalSetTimeout = global.setTimeout;
        this.originalSetInterval = global.setInterval;
        this.originalSetImmediate = global.setImmediate;
    }

    enable() {
        global.setTimeout = (fn, delay, ...args) => {
            const safeDelay = Math.max(delay || 0, config.optimizers.timer.minTimeoutDelay);
            return this.originalSetTimeout(fn, safeDelay, ...args);
        };

        global.setInterval = (fn, delay, ...args) => {
            const safeDelay = Math.max(delay || 0, config.optimizers.timer.minIntervalDelay);
            return this.originalSetInterval(fn, safeDelay, ...args);
        };
    }

    disable() {
        global.setTimeout = this.originalSetTimeout;
        global.setInterval = this.originalSetInterval;
    }
}
