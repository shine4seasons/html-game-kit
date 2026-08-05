/**
 * ============================================================
 * Generic Object Pool
 * ============================================================
 */

export class Pool {

    constructor(factory) {

        this.factory = factory;

        this.items = [];

    }

    get() {

        if (this.items.length > 0) {

            return this.items.pop();

        }

        return this.factory();

    }

    release(item) {

        this.items.push(item);

    }

}