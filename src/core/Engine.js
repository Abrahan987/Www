import { config } from './Config.js';
import { Logger } from '../utils/Logger.js';
import { Memory } from '../utils/Memory.js';
import { Metrics } from '../utils/Metrics.js';
import { CacheManager } from './CacheManager.js';
import { PerformanceMonitor } from './PerformanceMonitor.js';
import { PromiseOptimizer } from '../optimizer/PromiseOptimizer.js';
import { TimerOptimizer } from '../optimizer/TimerOptimizer.js';
import { EventOptimizer } from '../optimizer/EventOptimizer.js';
import pLimit from 'p-limit';

export class Engine {
    constructor() {
        if (!config.enabled) {
            Logger.warn('ZR1 Optimizer is disabled by configuration.');
            return;
        }

        Logger.info('🚀 ZR1 OPTIMIZER ESTÁ LISTO - Turbo activado');

        this.memoryLimit = Memory.detectMemoryLimit();
        this.cpuCores = Memory.getCpuCores();

        this.metrics = new Metrics();
        this.cacheManager = new CacheManager(this.memoryLimit);
        this.performanceMonitor = new PerformanceMonitor();

        this.setupConcurrencyControl();
        this.setupOptimizers();
        this.startMaintenanceCycle();
    }

    setupConcurrencyControl() {
        if (!config.concurrency.enabled) {
            this.limiter = fn => fn();
            this.activeOperations = new Set();
            Logger.info('Concurrency control is disabled.');
            return;
        }

        this.concurrencyLimit = Math.max(1, Math.floor(this.cpuCores * config.concurrency.limitFactor));
        this.limiter = pLimit(this.concurrencyLimit);
        this.activeOperations = new Set();
        Logger.debug(`Concurrency limit set to ${this.concurrencyLimit}`);
    }

    setupOptimizers() {
        if (config.optimizers.promise.enabled) {
            this.promiseOptimizer = new PromiseOptimizer(this.cacheManager, this.metrics);
            this.promiseOptimizer.enable();
            Logger.debug('PromiseOptimizer enabled.');
        }

        if (config.optimizers.timer.enabled) {
            this.timerOptimizer = new TimerOptimizer();
            this.timerOptimizer.enable();
            Logger.debug('TimerOptimizer enabled.');
        }

        if (config.optimizers.event.enabled) {
            this.eventOptimizer = new EventOptimizer(this.cacheManager);
            this.eventOptimizer.enable();
            Logger.debug('EventOptimizer enabled.');
        }
    }

    startMaintenanceCycle() {
        this.maintenanceInterval = setInterval(() => {
            this.performMaintenance();
        }, config.maintenance.interval);
    }

    performMaintenance() {
        const hitRate = this.cacheManager.getHitRate();
        const memoryPressure = Memory.hasMemoryPressure();

        this.cacheManager.adjustSize(hitRate, memoryPressure);

        if ((hitRate < config.cache.hitRateThreshold.low && this.cacheManager.getStats().gets > 100) || memoryPressure) {
            Logger.warn('Low cache hit rate or memory pressure detected. Clearing cache.');
            this.cacheManager.clear();
            Memory.cleanTemporaryMemory();
        }
    }

    async executeWithLimit(fn, operationId = 'unknown') {
        this.metrics.recordOperation();

        const measurement = this.performanceMonitor.startMeasurement(operationId);
        this.activeOperations.add(operationId);

        try {
            const result = await (this.limiter ? this.limiter(() => fn()) : fn());
            return result;
        } finally {
            this.activeOperations.delete(operationId);
            const duration = measurement.end();

            if (duration > config.performance.slowOperationThreshold) {
                this.metrics.recordSlowOperation();
                Logger.warn(`Slow operation detected: ${operationId} took ${Math.round(duration)}ms.`);
            }
        }
    }

    getStats() {
        return {
            metrics: this.metrics.getSummary(),
            cache: this.cacheManager.getStats(),
            memory: Memory.getMemoryUsage(),
            performance: {
                longTasks: this.performanceMonitor.getLongTasks(),
                activeOperations: this.activeOperations.size
            },
            configuration: {
                ...config,
                detected: {
                    concurrencyLimit: this.concurrencyLimit,
                    cacheSize: this.cacheManager.cache.maxSize,
                    memoryLimit: this.memoryLimit
                }
            }
        };
    }

    shutdown() {
        Logger.info('Shutting down ZR1 Optimizer.');
        if (this.maintenanceInterval) {
            clearInterval(this.maintenanceInterval);
        }

        if (this.promiseOptimizer) this.promiseOptimizer.disable();
        if (this.timerOptimizer) this.timerOptimizer.disable();
        if (this.eventOptimizer) this.eventOptimizer.disable();

        if (this.cacheManager) this.cacheManager.clear();
        if (this.activeOperations) this.activeOperations.clear();
    }
}
