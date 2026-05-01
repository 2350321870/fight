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
            bulletColor: '#00ff00',
            baseStats: {
                hp: 100,
                atk: 10,
                def: 0,
                critRate: 0.05,
                critDmg: 1.5
            }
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
            bulletColor: '#00aaff',
            baseStats: {
                hp: 150,
                atk: 12,
                def: 3,
                critRate: 0.08,
                critDmg: 1.6
            }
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
            bulletColor: '#ff6600',
            baseStats: {
                hp: 200,
                atk: 15,
                def: 5,
                critRate: 0.1,
                critDmg: 1.8
            }
        }
    ],
    
    RARITY: {
        COMMON: { name: '普通', color: '#aaaaaa', bgColor: '#555555' },
        GREEN: { name: '精良', color: '#00ff00', bgColor: '#005500' },
        BLUE: { name: '稀有', color: '#00aaff', bgColor: '#003366' },
        PURPLE: { name: '史诗', color: '#aa00ff', bgColor: '#440066' },
        ORANGE: { name: '传说', color: '#ff6600', bgColor: '#662200' }
    },
    
    EQUIPMENT_TYPES: {
        WEAPON: { name: '武器', icon: '🔫', mainStat: 'atk' },
        ARMOR: { name: '护甲', icon: '🛡️', mainStat: 'def' },
        ENGINE: { name: '引擎', icon: '⚡', mainStat: 'speed' },
        CHIP: { name: '芯片', icon: '💎', mainStat: 'critRate' }
    },
    
    EQUIPMENT_DATA: {
        weapon: [
            { name: '激光炮', rarity: 'COMMON', atk: 5, level: 1 },
            { name: '脉冲炮', rarity: 'GREEN', atk: 10, level: 1 },
            { name: '离子炮', rarity: 'BLUE', atk: 18, level: 1 },
            { name: '等离子炮', rarity: 'PURPLE', atk: 28, level: 1 },
            { name: '量子炮', rarity: 'ORANGE', atk: 45, level: 1 }
        ],
        armor: [
            { name: '轻型护甲', rarity: 'COMMON', def: 2, hp: 20, level: 1 },
            { name: '强化护甲', rarity: 'GREEN', def: 5, hp: 40, level: 1 },
            { name: '重型护甲', rarity: 'BLUE', def: 10, hp: 70, level: 1 },
            { name: '能量护盾', rarity: 'PURPLE', def: 16, hp: 120, level: 1 },
            { name: '量子护盾', rarity: 'ORANGE', def: 25, hp: 200, level: 1 }
        ],
        engine: [
            { name: '基础引擎', rarity: 'COMMON', speed: 1, level: 1 },
            { name: '涡轮引擎', rarity: 'GREEN', speed: 2, level: 1 },
            { name: '脉冲引擎', rarity: 'BLUE', speed: 3, level: 1 },
            { name: '离子引擎', rarity: 'PURPLE', speed: 4, level: 1 },
            { name: '超光速引擎', rarity: 'ORANGE', speed: 6, level: 1 }
        ],
        chip: [
            { name: '基础芯片', rarity: 'COMMON', critRate: 0.02, atk: 2, level: 1 },
            { name: '瞄准芯片', rarity: 'GREEN', critRate: 0.05, atk: 4, level: 1 },
            { name: '精准芯片', rarity: 'BLUE', critRate: 0.08, atk: 7, level: 1 },
            { name: '致命芯片', rarity: 'PURPLE', critRate: 0.12, critDmg: 0.1, level: 1 },
            { name: '神级芯片', rarity: 'ORANGE', critRate: 0.18, critDmg: 0.25, level: 1 }
        ]
    },
    
    PILOT_RARITY: {
        R: { name: 'R', color: '#aaaaaa', bgColor: '#333333', dropRate: 0.6 },
        SR: { name: 'SR', color: '#00aaff', bgColor: '#003366', dropRate: 0.25 },
        SSR: { name: 'SSR', color: '#ff00ff', bgColor: '#660066', dropRate: 0.12 },
        UR: { name: 'UR', color: '#ff6600', bgColor: '#662200', dropRate: 0.03 }
    },
    
    PILOT_DATA: [
        { id: 1, name: '小雪', rarity: 'R', stats: { atk: 3, def: 1 }, skill: '基础训练', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20anime%20girl%20pilot%20in%20blue%20uniform%20soft%20smile%20white%20hair%20blue%20eyes%20portrait%20simple%20background&image_size=portrait_4_3' },
        { id: 2, name: '美玲', rarity: 'R', stats: { hp: 15, speed: 0.5 }, skill: '敏捷训练', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pretty%20anime%20girl%20pilot%20orange%20hair%20ponytail%20energetic%20yellow%20uniform%20sporty%20portrait&image_size=portrait_4_3' },
        { id: 3, name: '小燕', rarity: 'R', stats: { critRate: 0.03, atk: 2 }, skill: '精准训练', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=shy%20anime%20girl%20pilot%20black%20short%20hair%20glasses%20purple%20uniform%2 intelligent%20look%20portrait&image_size=portrait_4_3' },
        
        { id: 4, name: '琳娜', rarity: 'SR', stats: { atk: 8, def: 3 }, skill: '火力支援', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=confident%20anime%20girl%20pilot%20blonde%20long%20hair%20red%20military%20uniform%20serious%20determined%20portrait&image_size=portrait_4_3' },
        { id: 5, name: '艾拉', rarity: 'SR', stats: { hp: 40, def: 5 }, skill: '防御姿态', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gentle%20anime%20girl%20pilot%20pink%20hair%20kind%20smile%20white%20medic%20uniform%20caring%20expression%20portrait&image_size=portrait_4_3' },
        { id: 6, name: '菲奥娜', rarity: 'SR', stats: { critRate: 0.06, critDmg: 0.15 }, skill: '致命一击', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sassy%20anime%20girl%20pilot%20red%20hair%20wink%20green%20eyes%20sniper%20uniform%2 mischievous%20portrait&image_size=portrait_4_3' },
        
        { id: 7, name: '塞丽娜', rarity: 'SSR', stats: { atk: 15, critRate: 0.05 }, skill: '歼灭模式', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20anime%20girl%20ace%20pilot%20silver%20hair%20icy%20blue%20eyes%20elite%20black%20uniform%20fierce%20expression%20portrait&image_size=portrait_4_3' },
        { id: 8, name: '露娜', rarity: 'SSR', stats: { def: 10, hp: 60, speed: 1 }, skill: '生存本能', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mysterious%20anime%20girl%20pilot%20purple%20long%20hair%2 starry%20eyes%20navy%20blue%20uniform%2 magical%20aura%20portrait&image_size=portrait_4_3' },
        { id: 9, name: '艾琳娜', rarity: 'SSR', stats: { critRate: 0.1, critDmg: 0.25 }, skill: '暴击精通', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sexy%20anime%20girl%20pilot%20auburn%20hair%20golden%20eyes%2 sultry%20look%20tight%20red%20uniform% glamorous%20portrait&image_size=portrait_4_3' },
        
        { id: 10, name: '蕾娜斯', rarity: 'UR', stats: { atk: 25, critRate: 0.08, critDmg: 0.15 }, skill: '绝对火力', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=legendary%20anime%20ace%20pilot%20flaming%20red%20hair%2 fiery%20orange%20eyes%2 burning%20aura%2 heroic%20black%20and%20red%20uniform%20epic%20portrait&image_size=portrait_4_3' },
        { id: 11, name: '雅典娜', rarity: 'UR', stats: { def: 18, hp: 100, speed: 2 }, skill: '战争女神', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=divine%20anime%20goddess%20pilot%20golden%20blonde%20hair%2 crown%2 shining%20blue%20eyes%2 white%20and%20gold%20greek%20armor%20majestic%20portrait&image_size=portrait_4_3' },
        { id: 12, name: '阿尔忒弥斯', rarity: 'UR', stats: { critRate: 0.15, critDmg: 0.35, atk: 10 }, skill: '月神之怒', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mystical%20anime%20moon%20goddess%20pilot%20silver%20white%2 hair%2 glowing%2 pale%20purple%2 eyes%2 crescent%20moon%2 symbol%2 dark%20blue%2 and%2 silver%2 uniform%2 ethereal%20portrait&image_size=portrait_4_3' }
    ],
    
    GACHA_COST: {
        single: 100,
        ten: 900
    },
    
    PLAYER_DIMENSIONS: {
        WIDTH: 32,
        HEIGHT: 40
    },
    
    ENEMY_TYPES: {
        SMALL: {
            name: 'small',
            width: 24,
            height: 24,
            hp: 15,
            speed: 1.2,
            score: 150,
            color: '#ff4444',
            fireRate: 2500,
            bulletSpeed: 3,
            bulletDamage: 8
        },
        MEDIUM: {
            name: 'medium',
            width: 32,
            height: 32,
            hp: 35,
            speed: 1.0,
            score: 400,
            color: '#ffaa00',
            fireRate: 2000,
            bulletSpeed: 4,
            bulletDamage: 12
        },
        LARGE: {
            name: 'large',
            width: 48,
            height: 48,
            hp: 80,
            speed: 0.8,
            score: 1500,
            color: '#aa00ff',
            fireRate: 1500,
            bulletSpeed: 5,
            bulletDamage: 18
        },
        BOSS: {
            name: 'boss',
            width: 80,
            height: 64,
            hp: 400,
            speed: 1.0,
            score: 8000,
            color: '#ff0066',
            fireRate: 700,
            bulletSpeed: 6,
            bulletDamage: 25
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
        },
        EQUIPMENT_BOX: {
            name: 'equipmentBox',
            color: '#ffaa00',
            symbol: '箱',
            duration: 0
        }
    },
    
    EQUIPMENT_DROP_CONFIG: {
        SMALL: {
            dropChance: 0.08,
            rarities: {
                COMMON: 0.85,
                GREEN: 0.15,
                BLUE: 0,
                PURPLE: 0,
                ORANGE: 0
            }
        },
        MEDIUM: {
            dropChance: 0.12,
            rarities: {
                COMMON: 0.5,
                GREEN: 0.35,
                BLUE: 0.15,
                PURPLE: 0,
                ORANGE: 0
            }
        },
        LARGE: {
            dropChance: 0.2,
            rarities: {
                COMMON: 0.25,
                GREEN: 0.4,
                BLUE: 0.25,
                PURPLE: 0.1,
                ORANGE: 0
            }
        },
        BOSS: {
            dropChance: 1,
            rarities: {
                COMMON: 0,
                GREEN: 0,
                BLUE: 0.1,
                PURPLE: 0.6,
                ORANGE: 0.3
            },
            dropCount: [2, 3]
        }
    },
    
    WAVE_REWARD_CONFIG: {
        everyNthWave: 5,
        reward: {
            type: 'equipmentBox',
            count: 1,
            guaranteedRarity: 'BLUE'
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
