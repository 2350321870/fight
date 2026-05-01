class InputSystem {
    constructor() {
        this.keys = {};
        this.keyJustPressed = {};
        this.lastKeyPressed = {};
        
        this.touchFollow = {
            isActive: false,
            touchId: null,
            targetX: 0,
            targetY: 0,
            currentX: 0,
            currentY: 0,
            dx: 0,
            dy: 0
        };
        
        this.mobileBombJustPressed = false;
        this.mobilePauseJustPressed = false;
        
        this.autoShoot = true;
        
        this.canvas = null;
        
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
        
        this.canvas = document.getElementById('gameCanvas');
        this.setupTouchFollowListeners();
        this.setupButtonListeners();
    }
    
    setupTouchFollowListeners() {
        const canvas = this.canvas;
        if (!canvas) return;
        
        const isButtonArea = (clientX, clientY) => {
            const bombBtn = document.getElementById('mobile-bomb-btn');
            const pauseBtn = document.getElementById('mobile-pause-btn');
            
            if (bombBtn) {
                const rect = bombBtn.getBoundingClientRect();
                if (clientX >= rect.left && clientX <= rect.right &&
                    clientY >= rect.top && clientY <= rect.bottom) {
                    return true;
                }
            }
            
            if (pauseBtn) {
                const rect = pauseBtn.getBoundingClientRect();
                if (clientX >= rect.left && clientX <= rect.right &&
                    clientY >= rect.top && clientY <= rect.bottom) {
                    return true;
                }
            }
            
            return false;
        };
        
        const getCanvasPosition = (clientX, clientY) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            return {
                x: (clientX - rect.left) * scaleX,
                y: (clientY - rect.top) * scaleY
            };
        };
        
        const handleTouchStart = (e) => {
            const touch = e.touches[0];
            
            if (isButtonArea(touch.clientX, touch.clientY)) {
                return;
            }
            
            const pos = getCanvasPosition(touch.clientX, touch.clientY);
            
            this.touchFollow.isActive = true;
            this.touchFollow.touchId = touch.identifier;
            this.touchFollow.targetX = pos.x;
            this.touchFollow.targetY = pos.y;
            this.touchFollow.currentX = pos.x;
            this.touchFollow.currentY = pos.y;
            
            e.preventDefault();
        };
        
        const handleTouchMove = (e) => {
            if (!this.touchFollow.isActive) return;
            
            for (const touch of e.touches) {
                if (touch.identifier === this.touchFollow.touchId) {
                    const pos = getCanvasPosition(touch.clientX, touch.clientY);
                    this.touchFollow.targetX = pos.x;
                    this.touchFollow.currentX = pos.x;
                    this.touchFollow.currentY = pos.y;
                    e.preventDefault();
                    break;
                }
            }
        };
        
        const handleTouchEnd = (e) => {
            if (!this.touchFollow.isActive) return;
            
            for (const touch of e.changedTouches) {
                if (touch.identifier === this.touchFollow.touchId) {
                    this.resetTouchFollow();
                    break;
                }
            }
        };
        
        const handleMouseDown = (e) => {
            if (isButtonArea(e.clientX, e.clientY)) {
                return;
            }
            
            const pos = getCanvasPosition(e.clientX, e.clientY);
            
            this.touchFollow.isActive = true;
            this.touchFollow.touchId = 'mouse';
            this.touchFollow.targetX = pos.x;
            this.touchFollow.targetY = pos.y;
            this.touchFollow.currentX = pos.x;
            this.touchFollow.currentY = pos.y;
            
            const handleMouseMove = (moveEvent) => {
                if (this.touchFollow.touchId === 'mouse') {
                    const movePos = getCanvasPosition(moveEvent.clientX, moveEvent.clientY);
                    this.touchFollow.targetX = movePos.x;
                    this.touchFollow.currentX = movePos.x;
                    this.touchFollow.currentY = movePos.y;
                }
            };
            
            const handleMouseUp = () => {
                if (this.touchFollow.touchId === 'mouse') {
                    this.resetTouchFollow();
                }
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
            
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            
            e.preventDefault();
        };
        
        canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
        document.addEventListener('touchmove', handleTouchMove, { passive: false });
        document.addEventListener('touchend', handleTouchEnd);
        
        canvas.addEventListener('mousedown', handleMouseDown);
    }
    
    setupButtonListeners() {
        const bombBtn = document.getElementById('mobile-bomb-btn');
        const pauseBtn = document.getElementById('mobile-pause-btn');
        
        if (bombBtn) {
            const handleBomb = (e) => {
                e.preventDefault();
                this.mobileBombJustPressed = true;
            };
            
            bombBtn.addEventListener('touchstart', handleBomb, { passive: false });
            bombBtn.addEventListener('click', handleBomb);
        }
        
        if (pauseBtn) {
            const handlePause = (e) => {
                e.preventDefault();
                this.mobilePauseJustPressed = true;
            };
            
            pauseBtn.addEventListener('touchstart', handlePause, { passive: false });
            pauseBtn.addEventListener('click', handlePause);
        }
    }
    
    resetTouchFollow() {
        this.touchFollow.isActive = false;
        this.touchFollow.touchId = null;
        this.touchFollow.targetX = 0;
        this.touchFollow.targetY = 0;
        this.touchFollow.currentX = 0;
        this.touchFollow.currentY = 0;
        this.touchFollow.dx = 0;
        this.touchFollow.dy = 0;
    }
    
    setPlayerPosition(playerX, playerY) {
        this.playerX = playerX;
        this.playerY = playerY;
    }
    
    update() {
        this.keyJustPressed = {};
        this.mobileBombJustPressed = false;
        this.mobilePauseJustPressed = false;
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
    
    getDirection(playerX, playerY) {
        let dx = 0;
        let dy = 0;
        
        if (this.isAnyKeyDown(Constants.KEYS.LEFT)) dx -= 1;
        if (this.isAnyKeyDown(Constants.KEYS.RIGHT)) dx += 1;
        if (this.isAnyKeyDown(Constants.KEYS.UP)) dy -= 1;
        if (this.isAnyKeyDown(Constants.KEYS.DOWN)) dy += 1;
        
        if (dx === 0 && dy === 0 && this.touchFollow.isActive) {
            const targetX = this.touchFollow.currentX;
            const targetY = this.touchFollow.currentY;
            
            const deltaX = targetX - playerX;
            const deltaY = targetY - playerY;
            const dist = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            
            if (dist > 3) {
                dx = deltaX / dist;
                dy = deltaY / dist;
            }
        }
        
        const epsilon = 0.01;
        if (Math.abs(dx) < epsilon) dx = 0;
        if (Math.abs(dy) < epsilon) dy = 0;
        
        if (dx !== 0 && dy !== 0) {
            const norm = 1 / Math.sqrt(2);
            dx *= norm;
            dy *= norm;
        }
        
        return { x: dx, y: dy };
    }
    
    wantsShoot() {
        if (this.autoShoot) {
            return true;
        }
        return this.isAnyKeyDown(Constants.KEYS.SHOOT);
    }
    
    wantsBomb() {
        if (this.mobileBombJustPressed) {
            return true;
        }
        return this.isAnyKeyJustPressed(Constants.KEYS.BOMB);
    }
    
    wantsPause() {
        if (this.mobilePauseJustPressed) {
            return true;
        }
        return this.isAnyKeyJustPressed(Constants.KEYS.PAUSE);
    }
    
    setAutoShoot(enabled) {
        this.autoShoot = enabled;
    }
    
    reset() {
        this.keys = {};
        this.keyJustPressed = {};
        this.resetTouchFollow();
        this.mobileBombJustPressed = false;
        this.mobilePauseJustPressed = false;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = InputSystem;
}
