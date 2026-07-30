/**
 * ============================================================
 * HTML5 Game Starter Kit
 * ------------------------------------------------------------
 * Lightweight global event system.
 *
 * This allows independent systems to communicate without
 * directly referencing each other.
 *
 * Example:
 *
 * EventBus.on(EVENTS.PLAYER_DIED, () => {});
 * EventBus.emit(EVENTS.PLAYER_DIED);
 *
 * ============================================================
 */

class EventBus {

    constructor() {

        /**
         * Event listeners.
         *
         * Map<
         *      eventName,
         *      Set<callback>
         * >
         */
        this._listeners = new Map();

    }

    /**
     * Register a listener.
     *
     * @param {string} eventName
     * @param {Function} callback
     * @returns {Function} unsubscribe function
     */
    on(eventName, callback) {

        if (!this._listeners.has(eventName)) {

            this._listeners.set(eventName, new Set());

        }

        this._listeners.get(eventName).add(callback);

        return () => {

            this.off(eventName, callback);

        };

    }

    /**
     * Register a listener that fires only once.
     *
     * @param {string} eventName
     * @param {Function} callback
     */
    once(eventName, callback) {

        const wrapper = (...args) => {

            this.off(eventName, wrapper);

            callback(...args);

        };

        this.on(eventName, wrapper);

    }

    /**
     * Remove listener.
     *
     * @param {string} eventName
     * @param {Function} callback
     */
    off(eventName, callback) {

        const listeners = this._listeners.get(eventName);

        if (!listeners) {

            return;

        }

        listeners.delete(callback);

        if (listeners.size === 0) {

            this._listeners.delete(eventName);

        }

    }

    /**
     * Emit event.
     *
     * @param {string} eventName
     * @param {*} payload
     */
    emit(eventName, payload = null) {

        const listeners = this._listeners.get(eventName);

        if (!listeners) {

            return;

        }

        // Clone to avoid modification during iteration.
        [...listeners].forEach(listener => {

            listener(payload);

        });

    }

    /**
     * Remove all listeners.
     */
    clear() {

        this._listeners.clear();

    }

    /**
     * Returns true if an event has listeners.
     *
     * @param {string} eventName
     * @returns {boolean}
     */
    has(eventName) {

        return this._listeners.has(eventName);

    }

}

export const EventBus = new EventBus();