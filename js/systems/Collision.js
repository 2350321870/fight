class CollisionSystem {
    static checkAABB(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    static checkCircleFast(circle1, circle2) {
        const dx = circle1.x - circle2.x;
        const dy = circle1.y - circle2.y;
        const radiusSum = circle1.radius + circle2.radius;
        const radiusSumSq = radiusSum * radiusSum;
        const distSq = dx * dx + dy * dy;
        return distSq < radiusSumSq;
    }
    
    static checkCircle(circle1, circle2) {
        return CollisionSystem.checkCircleFast(circle1, circle2);
    }
    
    static checkEntityCircle(entity1, entity2) {
        const radius1 = Math.min(entity1.width, entity1.height) / 2 * 0.8;
        const radius2 = Math.min(entity2.width, entity2.height) / 2 * 0.8;
        return CollisionSystem.checkCircleFast(
            { x: entity1.x, y: entity1.y, radius: radius1 },
            { x: entity2.x, y: entity2.y, radius: radius2 }
        );
    }
    
    static checkEntityAABB(entity1, entity2) {
        const halfW1 = entity1.width / 2;
        const halfH1 = entity1.height / 2;
        const halfW2 = entity2.width / 2;
        const halfH2 = entity2.height / 2;
        
        return entity1.x - halfW1 < entity2.x + halfW2 &&
               entity1.x + halfW1 > entity2.x - halfW2 &&
               entity1.y - halfH1 < entity2.y + halfH2 &&
               entity1.y + halfH1 > entity2.y - halfH2;
    }
    
    static checkEntityCollision(entity1, entity2, method = 'circle') {
        if (method === 'circle') {
            return CollisionSystem.checkEntityCircle(entity1, entity2);
        }
        return CollisionSystem.checkEntityAABB(entity1, entity2);
    }
    
    static checkBulletVsEnemy(bullet, enemy) {
        if (!bullet.isActive || !enemy.isActive) return false;
        if (!bullet.isPlayerBullet) return false;
        
        return CollisionSystem.checkEntityAABB(bullet, enemy);
    }
    
    static checkEnemyBulletVsPlayer(enemyBullet, player) {
        if (!enemyBullet.isActive || !player.isActive) return false;
        if (enemyBullet.isPlayerBullet) return false;
        
        return CollisionSystem.checkEntityCircle(enemyBullet, player);
    }
    
    static checkEnemyVsPlayer(enemy, player) {
        if (!enemy.isActive || !player.isActive) return false;
        return CollisionSystem.checkEntityCircle(enemy, player);
    }
    
    static checkPowerUpVsPlayer(powerUp, player) {
        if (!powerUp.isActive || !player.isActive) return false;
        return CollisionSystem.checkEntityCircle(powerUp, player);
    }
    
    static isOutOfBounds(entity, canvasWidth, canvasHeight, padding = 50) {
        return entity.x < -padding || 
               entity.x > canvasWidth + padding ||
               entity.y < -padding || 
               entity.y > canvasHeight + padding;
    }
    
    static isAboveScreen(entity, padding = 0) {
        return entity.y < -padding;
    }
    
    static isBelowScreen(entity, canvasHeight, padding = 0) {
        return entity.y > canvasHeight + padding;
    }
    
    static clampToBounds(entity, canvasWidth, canvasHeight) {
        const halfWidth = entity.width / 2;
        const halfHeight = entity.height / 2;
        
        entity.x = Utils.clamp(entity.x, halfWidth, canvasWidth - halfWidth);
        entity.y = Utils.clamp(entity.y, halfHeight, canvasHeight - halfHeight);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = CollisionSystem;
}
