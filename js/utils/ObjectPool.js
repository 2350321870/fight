class ObjectPool {
    constructor(createFn, resetFn, initialSize = 50, maxSize = 300) {
        this.createFn = createFn;
        this.resetFn = resetFn;
        this.maxSize = maxSize;
        this.pool = [];
        this.totalCreated = 0;
        
        for (let i = 0; i < initialSize; i++) {
            this.pool.push(this.createNew());
        }
    }
    
    createNew() {
        this.totalCreated++;
        return this.createFn();
    }
    
    acquire(...args) {
        let obj;
        if (this.pool.length > 0) {
            obj = this.pool.pop();
        } else {
            obj = this.createNew();
        }
        
        if (this.resetFn) {
            this.resetFn(obj, ...args);
        }
        
        obj.isActive = true;
        return obj;
    }
    
    release(obj) {
        if (!obj) return;
        
        obj.isActive = false;
        
        if (this.pool.length < this.maxSize) {
            this.pool.push(obj);
        }
    }
    
    releaseAll(activeObjects) {
        for (const obj of activeObjects) {
            this.release(obj);
        }
    }
    
    getPoolSize() {
        return this.pool.length;
    }
    
    getTotalCreated() {
        return this.totalCreated;
    }
    
    clear() {
        this.pool = [];
    }
}

class ObjectPoolManager {
    constructor() {
        this.pools = new Map();
    }
    
    registerPool(name, createFn, resetFn, initialSize = 50, maxSize = 300) {
        const pool = new ObjectPool(createFn, resetFn, initialSize, maxSize);
        this.pools.set(name, pool);
        return pool;
    }
    
    getPool(name) {
        return this.pools.get(name);
    }
    
    acquire(name, ...args) {
        const pool = this.pools.get(name);
        if (pool) {
            return pool.acquire(...args);
        }
        return null;
    }
    
    release(name, obj) {
        const pool = this.pools.get(name);
        if (pool) {
            pool.release(obj);
        }
    }
}

const poolManager = new ObjectPoolManager();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ObjectPool, ObjectPoolManager, poolManager };
}
