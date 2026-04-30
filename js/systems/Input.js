class InputSystem {
    constructor() {
        this.keys = {};
        this.keyJustPressed = {};
        this.lastKeyPressed = {};
        this.setupListeners();
    }
    
    setupListeners() {
        document.addEventListener('keydown', (e) => {
            if (!this.keys[e.code]) {
                this.keyJustPressed[e.code] = true;
            }
            this.keys[e.code] = true;
            this.lastKeyPressed[e.code] = Utils.getTimestamp();
            
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
                e.preventDefault();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    update() {
        this.keyJustPressed = {};
    }
    
    isKeyDown(code) {
        return this.keys[code] === true;
    }
    
    isKeyJustPressed(code) {
        return this.keyJustPressed[code] === true;
    }
    
    isAnyKeyDown(codes) {
        return codes.some(code => this.isKeyDown(code));
    }
    
    isAnyKeyJustPressed(codes) {
        return codes.some(code => this.isKeyJustPressed(code));
    }
    
    getDirection() {
        let dx = 0;
        let dy = 0;
        
        if (this.isAnyKeyDown(Constants.KEYS.LEFT)) dx -= 1;
        if (this.isAnyKeyDown(Constants.KEYS.RIGHT)) dx += 1;
        if (this.isAnyKeyDown(Constants.KEYS.UP)) dy -= 1;
        if (this.isAnyKeyDown(Constants.KEYS.DOWN)) dy += 1;
        
        if (dx !== 0 && dy !== 0) {
            const norm = 1 / Math.sqrt(2);
            dx *= norm;
            dy *= norm;
        }
        
        return { x: dx, y: dy };
    }
    
    wantsShoot() {
        return this.isAnyKeyDown(Constants.KEYS.SHOOT);
    }
    
    wantsBomb() {
        return this.isAnyKeyJustPressed(Constants.KEYS.BOMB);
    }
    
    wantsPause() {
        return this.isAnyKeyJustPressed(Constants.KEYS.PAUSE);
    }
    
    reset() {
        this.keys = {};
        this.keyJustPressed = {};
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = InputSystem;
}
