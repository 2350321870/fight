const Constants = {
    CANVAS_WIDTH: 640,
    CANVAS_HEIGHT: 960,
    
    GAME_STATES: {
        MENU: 'menu',
        SELECT: 'select',
        PLAYING: 'playing',
        PAUSED: 'paused',
        GAMEOVER: 'gameover'
    },
    
    SHIP_TYPES: [
        {
            name: '猎鹰 I',
            color: '#00ff00',
            speed: 12,
            fireRate: 200,
            maxHp: 1,
            bulletType: 'single',
            bulletSpeed: 10,
            bulletDamage: 1,
            bulletColor: '#00ff00'
        },
        {
            name: '闪电 II',
            color: '#00aaff',
            speed: 11,
            fireRate: 180,
            maxHp: 2,
            bulletType: 'double',
            bulletSpeed: 9,
            bulletDamage: 1,
            bulletColor: '#00aaff'
        },
        {
            name: '烈焰 III',
            color: '#ff6600',
            speed: 10,
            fireRate: 160,
            maxHp: 3,
            bulletType: 'triple',
            bulletSpeed: 8,
            bulletDamage: 2,
            bulletColor: '#ff6600'
        }
    ],
    
    PLAYER_DIMENSIONS: {
        WIDTH: 32,
        HEIGHT: 40
    },
    
    ENEMY_TYPES: {
        SMALL: {
            name: 'small',
            width: 24,
            height: 24,
            hp: 2,
            speed: 1.2,
            score: 150,
            color: '#ff4444',
            fireRate: 2500,
            bulletSpeed: 3,
            bulletDamage: 1
        },
        MEDIUM: {
            name: 'medium',
            width: 32,
            height: 32,
            hp: 5,
            speed: 1.0,
            score: 400,
            color: '#ffaa00',
            fireRate: 2000,
            bulletSpeed: 4,
            bulletDamage: 1
        },
        LARGE: {
            name: 'large',
            width: 48,
            height: 48,
            hp: 15,
            speed: 0.8,
            score: 1500,
            color: '#aa00ff',
            fireRate: 1500,
            bulletSpeed: 5,
            bulletDamage: 2
        },
        BOSS: {
            name: 'boss',
            width: 80,
            height: 64,
            hp: 150,
            speed: 1.0,
            score: 8000,
            color: '#ff0066',
            fireRate: 700,
            bulletSpeed: 6,
            bulletDamage: 2
        }
    },
    
    POWERUP_TYPES: {
        LIFE: {
            name: 'life',
            color: '#ff0000',
            symbol: '❤',
            duration: 0
        },
        WEAPON: {
            name: 'weapon',
            color: '#ffff00',
            symbol: 'P',
            duration: 0
        },
        SHIELD: {
            name: 'shield',
            color: '#00ffff',
            symbol: 'S',
            duration: 8000
        },
        BOMB: {
            name: 'bomb',
            color: '#ff00ff',
            symbol: 'B',
            duration: 0
        },
        SCORE: {
            name: 'score',
            color: '#00ff00',
            symbol: '$',
            duration: 0
        },
        RAGE: {
            name: 'rage',
            color: '#ff6600',
            symbol: '火',
            duration: 10000
        },
        WINGMAN: {
            name: 'wingman',
            color: '#66ff00',
            symbol: '僚',
            duration: 0
        },
        MAGNET: {
            name: 'magnet',
            color: '#ff00aa',
            symbol: '磁',
            duration: 8000
        }
    },
    
    WEAPON_LEVELS: [
        { name: 'LV.1', fireRate: 250, bulletCount: 1, spread: 0 },
        { name: 'LV.2', fireRate: 220, bulletCount: 1, spread: 0 },
        { name: 'LV.3', fireRate: 200, bulletCount: 2, spread: 15 },
        { name: 'LV.4', fireRate: 180, bulletCount: 2, spread: 20 },
        { name: 'LV.5', fireRate: 150, bulletCount: 3, spread: 25 }
    ],
    
    WAVE_CONFIG: [
        { enemies: [{ type: 'SMALL', count: 5 }], delay: 1000 },
        { enemies: [{ type: 'SMALL', count: 8 }], delay: 800 },
        { enemies: [{ type: 'SMALL', count: 5 }, { type: 'MEDIUM', count: 2 }], delay: 900 },
        { enemies: [{ type: 'MEDIUM', count: 5 }], delay: 1000 },
        { enemies: [{ type: 'MEDIUM', count: 4 }, { type: 'LARGE', count: 1 }], delay: 1100 },
        { enemies: [{ type: 'SMALL', count: 10 }, { type: 'MEDIUM', count: 3 }], delay: 700 },
        { enemies: [{ type: 'LARGE', count: 3 }], delay: 1200 },
        { enemies: [{ type: 'BOSS', count: 1 }], delay: 0 }
    ],
    
    PLAYER_START_X: 320,
    PLAYER_START_Y: 850,
    PLAYER_INITIAL_LIVES: 3,
    PLAYER_INITIAL_BOMBS: 3,
    PLAYER_MAX_WEAPON_LEVEL: 5,
    
    STAR_COUNT: 150,
    STAR_SPEED_MIN: 1,
    STAR_SPEED_MAX: 4,
    
    COMBO_TIMEOUT: 2000,
    
    KEYS: {
        UP: ['ArrowUp', 'KeyW'],
        DOWN: ['ArrowDown', 'KeyS'],
        LEFT: ['ArrowLeft', 'KeyA'],
        RIGHT: ['ArrowRight', 'KeyD'],
        SHOOT: ['Space'],
        BOMB: ['KeyB'],
        PAUSE: ['KeyP', 'Escape']
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Constants;
}
