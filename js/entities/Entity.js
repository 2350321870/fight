class Entity {
    constructor(x = 0, y = 0, width = 0, height = 0) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.vx = 0;
        this.vy = 0;
        this.isActive = true;
        this.createdAt = Utils.getTimestamp();
    }
    
    update(deltaTime) {
    }
    
    draw(ctx) {
    }
    
    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }
    
    getCenter() {
        return {
            x: this.x,
            y: this.y
        };
    }
    
    destroy() {
        this.isActive = false;
    }
    
    getAge() {
        return Utils.getTimestamp() - this.createdAt;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Entity;
}
