class InputSystem {
    constructor() {
        this.keys = {};
        this.keyJustPressed = {};
        this.lastKeyPressed = {};
        
        this.joystick = {
            isActive: false,
            touchId: null,
            centerX: 0,
            centerY: 0,
            outerRadius: 40,
            innerRadius: 16,
            dx: 0,
            dy: 0,
            element: null,
            outerElement: null,
            innerElement: null
        };
        
        this.mobileBombJustPressed = false;
        this.mobilePauseJustPressed = false;
        
        this.autoShoot = true;
        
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
        
        this.setupJoystickListeners();
        this.setupButtonListeners();
    }
    
    setupJoystickListeners() {
        const joystickArea = document.getElementById('joystick-area');
        const joystickOuter = document.getElementById('joystick-outer');
        const joystickInner = document.getElementById('joystick-inner');
        
        if (!joystickArea || !joystickOuter || !joystickInner) {
            return;
        }
        
        this.joystick.element = joystickArea;
        this.joystick.outerElement = joystickOuter;
        this.joystick.innerElement = joystickInner;
        
        const updateJoystickCenter = () => {
            const rect = joystickArea.getBoundingClientRect();
            this.joystick.centerX = rect.left + rect.width / 2;
            this.joystick.centerY = rect.top + rect.height / 2;
        };
        
        updateJoystickCenter();
        window.addEventListener('resize', updateJoystickCenter);
        
        const handleTouchStart = (e) => {
            if (this.joystick.isActive) return;
            
            const touch = e.touches[0];
            const rect = joystickArea.getBoundingClientRect();
            
            if (touch.clientX >= rect.left && touch.clientX <= rect.right &&
                touch.clientY >= rect.top && touch.clientY <= rect.bottom) {
                
                e.preventDefault();
                this.joystick.isActive = true;
                this.joystick.touchId = touch.identifier;
                
                this.updateJoystickPosition(touch.clientX, touch.clientY);
            }
        };
        
        const handleTouchMove = (e) => {
            if (!this.joystick.isActive) return;
            
            for (const touch of e.touches) {
                if (touch.identifier === this.joystick.touchId) {
                    e.preventDefault();
                    this.updateJoystickPosition(touch.clientX, touch.clientY);
                    break;
                }
            }
        };
        
        const handleTouchEnd = (e) => {
            if (!this.joystick.isActive) return;
            
            for (const touch of e.changedTouches) {
                if (touch.identifier === this.joystick.touchId) {
                    this.resetJoystick();
                    break;
                }
            }
        };
        
        const handleMouseDown = (e) => {
            if (this.joystick.isActive) return;
            
            const rect = joystickArea.getBoundingClientRect();
            if (e.clientX >= rect.left && e.clientX <= rect.right &&
                e.clientY >= rect.top && e.clientY <= rect.bottom) {
                
                e.preventDefault();
                this.joystick.isActive = true;
                this.joystick.touchId = 'mouse';
                
                this.updateJoystickPosition(e.clientX, e.clientY);
                
                const handleMouseMove = (moveEvent) => {
                    if (this.joystick.touchId === 'mouse') {
                        this.updateJoystickPosition(moveEvent.clientX, moveEvent.clientY);
                    }
                };
                
                const handleMouseUp = () => {
                    if (this.joystick.touchId === 'mouse') {
                        this.resetJoystick();
                    }
                    document.removeEventListener('mousemove', handleMouseMove);
                    document.removeEventListener('mouseup', handleMouseUp);
                };
                
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
            }
        };
        
        joystickArea.addEventListener('touchstart', handleTouchStart, { passive: false });
        document.addEventListener('touchmove', handleTouchMove, { passive: false });
        document.addEventListener('touchend', handleTouchEnd);
        
        joystickArea.addEventListener('mousedown', handleMouseDown);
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
    
    updateJoystickPosition(clientX, clientY) {
        if (!this.joystick.element) return;
        
        const rect = this.joystick.element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        let dx = clientX - centerX;
        let dy = clientY - centerY;
        
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > this.joystick.outerRadius) {
            const angle = Math.atan2(dy, dx);
            dx = Math.cos(angle) * this.joystick.outerRadius;
            dy = Math.sin(angle) * this.joystick.outerRadius;
        }
        
        this.joystick.dx = dx / this.joystick.outerRadius;
        this.joystick.dy = dy / this.joystick.outerRadius;
        
        if (this.joystick.innerElement) {
            this.joystick.innerElement.style.transform = 
                `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        }
    }
    
    resetJoystick() {
        this.joystick.isActive = false;
        this.joystick.touchId = null;
        this.joystick.dx = 0;
        this.joystick.dy = 0;
        
        if (this.joystick.innerElement) {
            this.joystick.innerElement.style.transform = 'translate(-50%, -50%)';
        }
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
    
    getDirection() {
        let dx = 0;
        let dy = 0;
        
        if (this.isAnyKeyDown(Constants.KEYS.LEFT)) dx -= 1;
        if (this.isAnyKeyDown(Constants.KEYS.RIGHT)) dx += 1;
        if (this.isAnyKeyDown(Constants.KEYS.UP)) dy -= 1;
        if (this.isAnyKeyDown(Constants.KEYS.DOWN)) dy += 1;
        
        if (this.joystick.isActive) {
            const joystickDx = this.joystick.dx;
            const joystickDy = this.joystick.dy;
            
            if (isFinite(joystickDx) && isFinite(joystickDy) &&
                (Math.abs(joystickDx) > 0.01 || Math.abs(joystickDy) > 0.01)) {
                dx = joystickDx;
                dy = joystickDy;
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
        this.resetJoystick();
        this.mobileBombJustPressed = false;
        this.mobilePauseJustPressed = false;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = InputSystem;
}
