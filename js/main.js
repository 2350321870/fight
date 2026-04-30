let game = null;

document.addEventListener('DOMContentLoaded', () => {
    const collisionSystem = new CollisionSystem();
    window.CollisionSystem = collisionSystem;
    
    game = new Game();
    
    console.log('🚀 雷霆战机已加载！');
    console.log('📖 操作说明:');
    console.log('  - WASD / 方向键: 移动');
    console.log('  - 空格键: 发射武器');
    console.log('  - B键: 使用炸弹');
    console.log('  - P / ESC: 暂停游戏');
});
