// ========================================
// ネジ外しパズル - メインゲームロジック
// ========================================

const HOLDER_MAX = 5;
const SCREW_RADIUS = 16;
const COLORS = {
    red:    { fill: '#e74c3c', stroke: '#c0392b', light: '#ff6b6b' },
    blue:   { fill: '#3498db', stroke: '#2980b9', light: '#74b9ff' },
    green:  { fill: '#2ecc71', stroke: '#27ae60', light: '#55efc4' },
    yellow: { fill: '#f1c40f', stroke: '#f39c12', light: '#ffeaa7' },
    purple: { fill: '#9b59b6', stroke: '#8e44ad', light: '#d6a2e8' },
    orange: { fill: '#e67e22', stroke: '#d35400', light: '#fab1a0' },
    pink:   { fill: '#fd79a8', stroke: '#e84393', light: '#ffcccc' },
    cyan:   { fill: '#00cec9', stroke: '#00b894', light: '#81ecec' },
};

const PLATE_COLORS = [
    { fill: '#e74c3c', stroke: '#c0392b', name: 'red' },
    { fill: '#3498db', stroke: '#2980b9', name: 'blue' },
    { fill: '#2ecc71', stroke: '#27ae60', name: 'green' },
    { fill: '#f1c40f', stroke: '#f39c12', name: 'yellow' },
    { fill: '#9b59b6', stroke: '#8e44ad', name: 'purple' },
    { fill: '#e67e22', stroke: '#d35400', name: 'orange' },
    { fill: '#fd79a8', stroke: '#e84393', name: 'pink' },
    { fill: '#00cec9', stroke: '#00b894', name: 'cyan' },
];

// ========================================
// レベルデータ
// ========================================
function createLevels() {
    const W = 360;
    const H = 500;
    return [
        // レベル1: チュートリアル - 2枚のプレート
        {
            plates: [
                { x: 130, y: 200, w: 160, h: 80, color: 0, angle: 0 },
                { x: 100, y: 250, w: 160, h: 80, color: 1, angle: 0 },
            ],
            screws: [
                { x: 160, y: 220, colors: [0] },
                { x: 230, y: 220, colors: [0] },
                { x: 140, y: 280, colors: [1] },
                { x: 210, y: 280, colors: [1] },
            ],
        },
        // レベル2: 3枚のプレート
        {
            plates: [
                { x: 80, y: 150, w: 180, h: 70, color: 0, angle: 0 },
                { x: 120, y: 210, w: 180, h: 70, color: 2, angle: 0 },
                { x: 60, y: 270, w: 180, h: 70, color: 1, angle: 0 },
            ],
            screws: [
                { x: 130, y: 180, colors: [0] },
                { x: 210, y: 180, colors: [0] },
                { x: 170, y: 240, colors: [2] },
                { x: 250, y: 240, colors: [2] },
                { x: 110, y: 300, colors: [1] },
                { x: 190, y: 300, colors: [1] },
            ],
        },
        // レベル3: 重なったプレート - 共有ネジ
        {
            plates: [
                { x: 80, y: 160, w: 200, h: 80, color: 0, angle: 0 },
                { x: 100, y: 220, w: 200, h: 80, color: 3, angle: 0 },
            ],
            screws: [
                { x: 140, y: 190, colors: [0] },
                { x: 230, y: 190, colors: [0] },
                { x: 180, y: 250, colors: [0, 3] },
                { x: 250, y: 260, colors: [3] },
                { x: 150, y: 260, colors: [3] },
            ],
        },
        // レベル4: 4枚の重なり
        {
            plates: [
                { x: 60, y: 130, w: 160, h: 70, color: 4, angle: 0 },
                { x: 140, y: 130, w: 160, h: 70, color: 0, angle: 0 },
                { x: 60, y: 250, w: 160, h: 70, color: 1, angle: 0 },
                { x: 140, y: 250, w: 160, h: 70, color: 2, angle: 0 },
            ],
            screws: [
                { x: 110, y: 160, colors: [4] },
                { x: 170, y: 160, colors: [4, 0] },
                { x: 250, y: 160, colors: [0] },
                { x: 110, y: 280, colors: [1] },
                { x: 170, y: 280, colors: [1, 2] },
                { x: 250, y: 280, colors: [2] },
            ],
        },
        // レベル5: 十字配置
        {
            plates: [
                { x: 110, y: 100, w: 140, h: 60, color: 0, angle: 0 },
                { x: 50, y: 180, w: 120, h: 160, color: 1, angle: 0 },
                { x: 190, y: 180, w: 120, h: 160, color: 2, angle: 0 },
                { x: 110, y: 340, w: 140, h: 60, color: 3, angle: 0 },
                { x: 120, y: 180, w: 120, h: 160, color: 5, angle: 0 },
            ],
            screws: [
                { x: 150, y: 120, colors: [0] },
                { x: 210, y: 120, colors: [0] },
                { x: 90, y: 220, colors: [1] },
                { x: 90, y: 300, colors: [1] },
                { x: 270, y: 220, colors: [2] },
                { x: 270, y: 300, colors: [2] },
                { x: 150, y: 360, colors: [3] },
                { x: 210, y: 360, colors: [3] },
                { x: 160, y: 240, colors: [5] },
                { x: 200, y: 280, colors: [5] },
            ],
        },
        // レベル6: 斜めプレート
        {
            plates: [
                { x: 50, y: 140, w: 200, h: 60, color: 6, angle: 15 },
                { x: 110, y: 200, w: 200, h: 60, color: 7, angle: -15 },
                { x: 50, y: 290, w: 200, h: 60, color: 0, angle: 10 },
            ],
            screws: [
                { x: 110, y: 160, colors: [6] },
                { x: 200, y: 155, colors: [6] },
                { x: 160, y: 215, colors: [7] },
                { x: 260, y: 225, colors: [7] },
                { x: 100, y: 310, colors: [0] },
                { x: 200, y: 305, colors: [0] },
            ],
        },
        // レベル7: 複雑な重なり
        {
            plates: [
                { x: 40, y: 120, w: 150, h: 70, color: 0, angle: 0 },
                { x: 170, y: 120, w: 150, h: 70, color: 1, angle: 0 },
                { x: 80, y: 200, w: 200, h: 70, color: 2, angle: 0 },
                { x: 60, y: 290, w: 130, h: 70, color: 4, angle: 0 },
                { x: 170, y: 290, w: 130, h: 70, color: 5, angle: 0 },
            ],
            screws: [
                { x: 90, y: 150, colors: [0] },
                { x: 150, y: 150, colors: [0, 1] },
                { x: 270, y: 150, colors: [1] },
                { x: 140, y: 230, colors: [2] },
                { x: 230, y: 230, colors: [2] },
                { x: 100, y: 320, colors: [4] },
                { x: 160, y: 320, colors: [4, 5] },
                { x: 250, y: 320, colors: [5] },
            ],
        },
        // レベル8: 3色共有ネジ
        {
            plates: [
                { x: 50, y: 130, w: 260, h: 60, color: 0, angle: 0 },
                { x: 80, y: 200, w: 200, h: 60, color: 3, angle: 0 },
                { x: 50, y: 270, w: 260, h: 60, color: 1, angle: 0 },
                { x: 120, y: 180, w: 120, h: 140, color: 7, angle: 0 },
            ],
            screws: [
                { x: 100, y: 155, colors: [0] },
                { x: 260, y: 155, colors: [0] },
                { x: 130, y: 225, colors: [3] },
                { x: 230, y: 225, colors: [3] },
                { x: 100, y: 295, colors: [1] },
                { x: 260, y: 295, colors: [1] },
                { x: 180, y: 200, colors: [7] },
                { x: 180, y: 270, colors: [7] },
            ],
        },
        // レベル9: 多重ネジ
        {
            plates: [
                { x: 40, y: 100, w: 140, h: 100, color: 0, angle: 0 },
                { x: 180, y: 100, w: 140, h: 100, color: 1, angle: 0 },
                { x: 40, y: 230, w: 140, h: 100, color: 2, angle: 0 },
                { x: 180, y: 230, w: 140, h: 100, color: 4, angle: 0 },
                { x: 110, y: 160, w: 140, h: 110, color: 6, angle: 0 },
            ],
            screws: [
                { x: 80, y: 130, colors: [0] },
                { x: 140, y: 170, colors: [0, 6] },
                { x: 220, y: 130, colors: [1] },
                { x: 280, y: 170, colors: [1] },
                { x: 80, y: 260, colors: [2] },
                { x: 140, y: 300, colors: [2] },
                { x: 220, y: 260, colors: [4, 6] },
                { x: 280, y: 300, colors: [4] },
                { x: 180, y: 210, colors: [6] },
            ],
        },
        // レベル10: グランドフィナーレ
        {
            plates: [
                { x: 30, y: 90, w: 140, h: 65, color: 0, angle: 0 },
                { x: 190, y: 90, w: 140, h: 65, color: 1, angle: 0 },
                { x: 60, y: 170, w: 240, h: 65, color: 2, angle: 0 },
                { x: 30, y: 250, w: 140, h: 65, color: 4, angle: 0 },
                { x: 190, y: 250, w: 140, h: 65, color: 5, angle: 0 },
                { x: 80, y: 330, w: 200, h: 65, color: 7, angle: 0 },
            ],
            screws: [
                { x: 70, y: 115, colors: [0] },
                { x: 130, y: 115, colors: [0] },
                { x: 230, y: 115, colors: [1] },
                { x: 290, y: 115, colors: [1] },
                { x: 120, y: 195, colors: [2] },
                { x: 180, y: 195, colors: [2] },
                { x: 250, y: 195, colors: [2] },
                { x: 70, y: 275, colors: [4] },
                { x: 130, y: 275, colors: [4, 5] },
                { x: 230, y: 275, colors: [5] },
                { x: 290, y: 275, colors: [5] },
                { x: 130, y: 355, colors: [7] },
                { x: 230, y: 355, colors: [7] },
            ],
        },
    ];
}

// ========================================
// ゲーム状態
// ========================================
class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.levels = createLevels();
        this.currentLevel = 0;
        this.clearedLevels = this.loadProgress();
        this.holder = [];
        this.plates = [];
        this.screws = [];
        this.animating = false;
        this.fallingPlates = [];
        this.unscrewingScrew = null;

        this.setupCanvas();
        this.setupEvents();
        this.showScreen('title-screen');
        this.renderLevelGrid();
    }

    loadProgress() {
        try {
            const data = localStorage.getItem('screw-puzzle-progress');
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    saveProgress() {
        try {
            localStorage.setItem('screw-puzzle-progress', JSON.stringify(this.clearedLevels));
        } catch {}
    }

    setupCanvas() {
        const area = document.getElementById('game-area');
        const resize = () => {
            const rect = area.getBoundingClientRect();
            const w = Math.min(rect.width - 20, 360);
            const h = Math.min(rect.height - 20, 500);
            this.canvas.width = w;
            this.canvas.height = h;
            this.canvas.style.width = w + 'px';
            this.canvas.style.height = h + 'px';
            if (this.screws.length > 0) this.render();
        };
        window.addEventListener('resize', resize);
        // Initial sizing delayed to after layout
        setTimeout(resize, 50);
    }

    setupEvents() {
        // タイトル画面
        document.getElementById('start-btn').addEventListener('click', () => {
            this.showScreen('level-screen');
        });

        // レベル選択から戻る
        document.getElementById('back-to-title').addEventListener('click', () => {
            this.showScreen('title-screen');
        });

        // ゲームから戻る
        document.getElementById('back-to-levels').addEventListener('click', () => {
            this.showScreen('level-screen');
        });

        // リトライ
        document.getElementById('retry-btn').addEventListener('click', () => {
            this.startLevel(this.currentLevel);
        });

        // 次のレベル
        document.getElementById('next-level-btn').addEventListener('click', () => {
            if (this.currentLevel + 1 < this.levels.length) {
                this.startLevel(this.currentLevel + 1);
            } else {
                this.showScreen('level-screen');
            }
        });

        // レベル選択に戻る（クリア画面から）
        document.getElementById('back-to-levels-2').addEventListener('click', () => {
            this.showScreen('level-screen');
        });

        // リトライ（ゲームオーバーから）
        document.getElementById('retry-btn-2').addEventListener('click', () => {
            this.startLevel(this.currentLevel);
        });

        // レベル選択に戻る（ゲームオーバーから）
        document.getElementById('back-to-levels-3').addEventListener('click', () => {
            this.showScreen('level-screen');
        });

        // キャンバスのクリック/タップ
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            const touch = e.changedTouches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.handleClickAt(touch.clientX - rect.left, touch.clientY - rect.top);
        });
    }

    showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        if (id === 'level-screen') {
            this.renderLevelGrid();
        }
    }

    renderLevelGrid() {
        const grid = document.getElementById('level-grid');
        grid.innerHTML = '';
        for (let i = 0; i < this.levels.length; i++) {
            const btn = document.createElement('button');
            const cleared = this.clearedLevels.includes(i);
            const unlocked = i === 0 || this.clearedLevels.includes(i - 1);

            btn.className = 'level-btn ' + (cleared ? 'cleared' : unlocked ? 'unlocked' : 'locked');
            btn.innerHTML = `
                <span>${i + 1}</span>
                ${cleared ? '<span class="star">★★★</span>' : ''}
            `;

            if (unlocked) {
                btn.addEventListener('click', () => this.startLevel(i));
            }
            grid.appendChild(btn);
        }
    }

    startLevel(levelIndex) {
        this.currentLevel = levelIndex;
        this.holder = [];
        this.fallingPlates = [];
        this.unscrewingScrew = null;
        this.animating = false;

        const level = this.levels[levelIndex];

        // プレートをコピー
        this.plates = level.plates.map((p, i) => ({
            ...p,
            id: i,
            alive: true,
            opacity: 1,
            fallY: 0,
            fallSpeed: 0,
        }));

        // ネジをコピー
        this.screws = level.screws.map((s, i) => ({
            ...s,
            id: i,
            alive: true,
            unscrewing: false,
            rotation: 0,
            scale: 1,
        }));

        document.getElementById('level-title').textContent = `レベル ${levelIndex + 1}`;
        this.showScreen('game-screen');
        this.updateHolder();

        // Resize canvas after screen is visible
        setTimeout(() => {
            const area = document.getElementById('game-area');
            const rect = area.getBoundingClientRect();
            const w = Math.min(rect.width - 20, 360);
            const h = Math.min(rect.height - 20, 500);
            this.canvas.width = w;
            this.canvas.height = h;
            this.canvas.style.width = w + 'px';
            this.canvas.style.height = h + 'px';
            this.render();
        }, 50);
    }

    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.handleClickAt(e.clientX - rect.left, e.clientY - rect.top);
    }

    handleClickAt(x, y) {
        if (this.animating) return;

        // ネジとの当たり判定
        // 上に描画されているネジを優先するため逆順
        for (let i = this.screws.length - 1; i >= 0; i--) {
            const screw = this.screws[i];
            if (!screw.alive) continue;

            const dx = x - screw.x;
            const dy = y - screw.y;
            if (dx * dx + dy * dy <= (SCREW_RADIUS + 8) * (SCREW_RADIUS + 8)) {
                this.removeScrew(screw);
                return;
            }
        }
    }

    removeScrew(screw) {
        if (this.holder.length >= HOLDER_MAX) return;

        screw.alive = false;
        // ネジの色を決定（最初のプレートの色を使用）
        const colorIndex = screw.colors[0];
        this.holder.push({
            color: colorIndex,
            screwId: screw.id,
        });

        this.animating = true;
        this.animateUnscrewing(screw, () => {
            this.checkPlates();
            this.updateHolder();
            this.animating = false;

            // マッチングチェック
            this.checkHolderMatch();
        });
    }

    animateUnscrewing(screw, callback) {
        let rotation = 0;
        let scale = 1;
        const animate = () => {
            rotation += 30;
            scale -= 0.05;
            screw.rotation = rotation;
            screw.scale = Math.max(0, scale);
            this.render();
            if (scale > 0) {
                requestAnimationFrame(animate);
            } else {
                callback();
            }
        };
        requestAnimationFrame(animate);
    }

    checkPlates() {
        for (const plate of this.plates) {
            if (!plate.alive) continue;

            // このプレートに関連する生きているネジがあるか
            const hasScrew = this.screws.some(
                s => s.alive && s.colors.includes(plate.color)
            );

            if (!hasScrew) {
                plate.alive = false;
                this.animatePlateFall(plate);
            }
        }
    }

    animatePlateFall(plate) {
        this.fallingPlates.push(plate);
        const animate = () => {
            plate.fallSpeed += 0.8;
            plate.fallY += plate.fallSpeed;
            plate.opacity = Math.max(0, 1 - plate.fallY / 300);
            this.render();
            if (plate.opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                this.fallingPlates = this.fallingPlates.filter(p => p !== plate);
                this.checkWin();
            }
        };
        requestAnimationFrame(animate);
    }

    checkHolderMatch() {
        // 同じ色のネジが3つ揃ったら消す
        const colorCounts = {};
        for (const item of this.holder) {
            colorCounts[item.color] = (colorCounts[item.color] || 0) + 1;
        }

        for (const [color, count] of Object.entries(colorCounts)) {
            if (count >= 3) {
                // 3つ消す
                let removed = 0;
                this.holder = this.holder.filter(item => {
                    if (item.color === parseInt(color) && removed < 3) {
                        removed++;
                        return false;
                    }
                    return true;
                });
                this.updateHolder();
                // 再帰的にチェック
                this.checkHolderMatch();
                return;
            }
        }

        // ゲームオーバーチェック
        if (this.holder.length >= HOLDER_MAX) {
            const aliveScrews = this.screws.filter(s => s.alive);
            if (aliveScrews.length > 0) {
                setTimeout(() => this.showScreen('gameover-screen'), 500);
            }
        }
    }

    checkWin() {
        const alivePlates = this.plates.filter(p => p.alive);
        const aliveScrews = this.screws.filter(s => s.alive);
        if (alivePlates.length === 0 && aliveScrews.length === 0) {
            // クリア！
            if (!this.clearedLevels.includes(this.currentLevel)) {
                this.clearedLevels.push(this.currentLevel);
                this.saveProgress();
            }
            const msg = this.currentLevel + 1 < this.levels.length
                ? `レベル ${this.currentLevel + 1} をクリアしました！`
                : '全レベルクリア！おめでとうございます！';
            document.getElementById('clear-message').textContent = msg;
            setTimeout(() => this.showScreen('clear-screen'), 600);
        }
    }

    updateHolder() {
        const slots = document.getElementById('holder-slots');
        slots.innerHTML = '';
        for (let i = 0; i < HOLDER_MAX; i++) {
            const slot = document.createElement('div');
            slot.className = 'holder-slot';
            if (i < this.holder.length) {
                slot.classList.add('filled');
                const colorIdx = this.holder[i].color;
                const color = PLATE_COLORS[colorIdx];
                const screwDiv = document.createElement('div');
                screwDiv.className = 'screw-in-holder';
                screwDiv.style.background = color.fill;
                slot.style.borderColor = color.fill;
                slot.appendChild(screwDiv);
            }
            slots.appendChild(slot);
        }
    }

    // ========================================
    // 描画
    // ========================================
    render() {
        const ctx = this.ctx;
        const W = this.canvas.width;
        const H = this.canvas.height;

        ctx.clearRect(0, 0, W, H);

        // 背景グリッド
        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 30) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H);
            ctx.stroke();
        }
        for (let y = 0; y < H; y += 30) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(W, y);
            ctx.stroke();
        }

        // プレートを描画（下から順）
        for (const plate of this.plates) {
            if (!plate.alive && !this.fallingPlates.includes(plate)) continue;
            this.drawPlate(plate);
        }

        // ネジを描画
        for (const screw of this.screws) {
            if (!screw.alive && screw.scale <= 0) continue;
            this.drawScrew(screw);
        }
    }

    drawPlate(plate) {
        const ctx = this.ctx;
        const color = PLATE_COLORS[plate.color];

        ctx.save();
        ctx.globalAlpha = plate.opacity;
        ctx.translate(plate.x + plate.w / 2, plate.y + plate.h / 2 + plate.fallY);

        if (plate.angle) {
            ctx.rotate((plate.angle * Math.PI) / 180);
        }

        const x = -plate.w / 2;
        const y = -plate.h / 2;
        const r = 10;

        // 影
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        this.roundRect(ctx, x + 3, y + 3, plate.w, plate.h, r);
        ctx.fill();

        // プレート本体
        const gradient = ctx.createLinearGradient(x, y, x, y + plate.h);
        gradient.addColorStop(0, color.fill);
        gradient.addColorStop(1, color.stroke);
        ctx.fillStyle = gradient;
        this.roundRect(ctx, x, y, plate.w, plate.h, r);
        ctx.fill();

        // 枠線
        ctx.strokeStyle = color.stroke;
        ctx.lineWidth = 2;
        this.roundRect(ctx, x, y, plate.w, plate.h, r);
        ctx.stroke();

        // ハイライト
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        this.roundRect(ctx, x + 4, y + 4, plate.w - 8, plate.h / 3, r - 2);
        ctx.fill();

        // ネジ穴（模様）
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        for (let i = 0; i < 3; i++) {
            const dotX = x + 20 + i * (plate.w - 40) / 2;
            const dotY = y + plate.h - 15;
            ctx.beginPath();
            ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    drawScrew(screw) {
        const ctx = this.ctx;
        const colorIdx = screw.colors[0];
        const color = PLATE_COLORS[colorIdx];

        ctx.save();
        ctx.translate(screw.x, screw.y);
        ctx.rotate((screw.rotation * Math.PI) / 180);
        ctx.scale(screw.scale, screw.scale);

        // 影
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.arc(2, 2, SCREW_RADIUS, 0, Math.PI * 2);
        ctx.fill();

        // ネジ外周
        const gradient = ctx.createRadialGradient(
            -3, -3, 2,
            0, 0, SCREW_RADIUS
        );
        gradient.addColorStop(0, '#f0f0f0');
        gradient.addColorStop(0.5, '#d0d0d0');
        gradient.addColorStop(1, '#a0a0a0');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, SCREW_RADIUS, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#888';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, SCREW_RADIUS, 0, Math.PI * 2);
        ctx.stroke();

        // 色付きの中心
        const innerR = SCREW_RADIUS * 0.6;
        const innerGrad = ctx.createRadialGradient(
            -2, -2, 1,
            0, 0, innerR
        );
        innerGrad.addColorStop(0, color.fill);
        innerGrad.addColorStop(1, color.stroke);
        ctx.fillStyle = innerGrad;
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.fill();

        // 十字の溝
        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(-innerR * 0.6, 0);
        ctx.lineTo(innerR * 0.6, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -innerR * 0.6);
        ctx.lineTo(0, innerR * 0.6);
        ctx.stroke();

        // 光沢
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.arc(-3, -3, SCREW_RADIUS * 0.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }
}

// ========================================
// ゲーム起動
// ========================================
window.addEventListener('DOMContentLoaded', () => {
    new Game();
});
