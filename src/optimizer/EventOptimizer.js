import { EventEmitter } from 'events';
import { config } from '../core/Config.js';

export class EventOptimizer {
    constructor(cacheManager) {
        this.cacheManager = cacheManager;
        this.originalEmit = EventEmitter.prototype.emit;
    }

    enable() {
        const self = this;

        EventEmitter.prototype.emit = function(event, ...args) {
            try {
                const eventKey = `event:${this.constructor.name}:${event}:${JSON.stringify(args)}`;

                if (self.cacheManager.has(eventKey)) {
                    return true;
                }

                self.cacheManager.set(eventKey, true, { maxAge: config.optimizers.event.cacheMaxAge });
            } catch (error) {
                // Non-serializable args, ignore caching
            }

            return self.originalEmit.apply(this, [event, ...args]);
        };
    }

    disable() {
        EventEmitter.prototype.emit = this.originalEmit;
    }
}
