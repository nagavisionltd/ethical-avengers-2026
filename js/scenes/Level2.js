export default class Level2 extends Phaser.Scene {
    player;
    cursors;
    keyZ; keySpace; keyX; keyE; keyC;
    
    // States
    isAttacking = false;
    isFlying = false;
    jumpCount = 0;
    health = 1.0;
    score = 0;
    
    // Combo
    comboCount = 0;
    lastPunchTime = 0;
    comboWindow = 800; 
    
    // Flight
    currentFlySpeed = 0;
    maxFlySpeed = 800;
    flyAcceleration = 1.4; 
    
    specialBlastPhase = 0; 

    // Env
    bgBack; bgMid; bgNear;
    platforms;
    enemies;
    projectiles;

    constructor() {
        super('level2');
    }

    create() {
        console.log("Level 2: Mars Started.");
        const { width, height } = this.scale;

        // --- WORLD ---
        const levelWidth = width * 6; 
        const levelHeight = height * 1.5;
        const groundY = levelHeight * 0.85; 

        this.physics.world.setBounds(0, 0, levelWidth, levelHeight);

        // --- PARALLAX ---
        const bgScale = 3; 
        this.bgBack = this.add.tileSprite(0, 0, levelWidth, levelHeight, 'mars_back').setOrigin(0, 0).setScrollFactor(0);
        this.bgBack.tileScaleX = bgScale; this.bgBack.tileScaleY = bgScale;
        this.bgMid = this.add.tileSprite(0, 0, levelWidth, levelHeight, 'mars_mid').setOrigin(0, 0).setScrollFactor(0);
        this.bgMid.tileScaleX = bgScale; this.bgMid.tileScaleY = bgScale;
        this.bgNear = this.add.tileSprite(0, 0, levelWidth, levelHeight, 'mars_near').setOrigin(0, 0).setScrollFactor(0);
        this.bgNear.tileScaleX = bgScale; this.bgNear.tileScaleY = bgScale;

        // --- LEGO GROUND ---
        this.platforms = this.physics.add.staticGroup();
        
        const chunkScale = 3; 
        let currentX = 0;
        let currentY = groundY;
        
        const chunks = [
            { key: 'mars_floor_002', w: 32 },
            { key: 'mars_floor_004', w: 32 }
        ];

        while (currentX < levelWidth) {
            if (currentX > 500 && Math.random() < 0.15) {
                const step = Math.random() < 0.5 ? -32 : 32;
                if (currentY + step < levelHeight - 100 && currentY + step > levelHeight * 0.6) {
                    currentY += step;
                }
            }
            const chunk = Phaser.Math.RND.pick(chunks);
            this.platforms.create(currentX, currentY, chunk.key).setOrigin(0, 0).setScale(chunkScale).refreshBody();
            currentX += (chunk.w * chunkScale);
        }

        // --- PROPS ---
        this.add.image(500, groundY, 'mars_crystal_1').setOrigin(0.5, 1).setScale(2);
        this.add.image(1200, groundY, 'mars_plant_2').setOrigin(0.5, 1).setScale(2);

        // --- GROUPS ---
        this.enemies = this.physics.add.group();
        this.projectiles = this.physics.add.group();

        // --- PLAYER ---
        this.player = this.physics.add.sprite(100, groundY - 50, 'chibi_soul_idle');
        this.player.setOrigin(0.5, 1); 
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(60, 150);
        this.player.body.setOffset(12, 33);

        // --- COLLISIONS ---
        this.physics.add.collider(this.player, this.platforms, () => {
            if (this.player.body.touching.down) this.jumpCount = 0;
        });
        this.physics.add.collider(this.enemies, this.platforms);
        
        this.physics.add.overlap(this.player, this.enemies, this.handlePlayerHit, null, this);
        this.physics.add.overlap(this.projectiles, this.enemies, this.handleEnemyHit, null, this);

        // --- CONTROLS ---
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyZ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
        this.keyX = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
        this.keyC = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
        this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
        this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        // --- CAMERA ---
        this.cameras.main.setBounds(0, 0, levelWidth, levelHeight);
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, 150);
        
        this.createAnimations();
        this.spawnEnemies(levelWidth, groundY);

        // UI
        this.scene.launch('uiscene');

        this.player.on('animationcomplete', (anim) => {
            if (anim.key.startsWith('punch_')) { 
                this.checkMeleeHit();
                this.isAttacking = false; 
                this.player.body.allowGravity = true; 
                if (!this.isFlying) this.player.play(this.player.body.blocked.down ? 'idle' : 'jump_up', true);
            }
            if (anim.key === 'ice_blast') { 
                this.fireIceProjectile(); 
                this.isAttacking = false; 
                this.player.body.allowGravity = true; 
            }
            if (anim.key === 'special_attack') { 
                this.fireGroundProjectile(); 
                this.isAttacking = false; 
            }
            if (anim.key === 'sb_charge') { 
                this.player.play('sb_fire'); 
                this.fireSpecialProjectile(); 
            } else if (anim.key === 'sb_fire') { 
                this.player.play('sb_cooldown'); 
            } else if (anim.key === 'sb_cooldown') { 
                this.isAttacking = false; 
                this.player.body.allowGravity = true; 
            }
        });
    }

    spawnEnemies(width, groundY) {
        // Walkers
        if (!this.anims.exists('walker_walk')) {
            this.anims.create({ key: 'walker_walk', frames: this.anims.generateFrameNumbers('alien_walker', { start: 0, end: 5 }), frameRate: 10, repeat: -1 });
        }
        for (let i = 0; i < 8; i++) {
            const x = Phaser.Math.Between(800, width - 200);
            const walker = this.enemies.create(x, groundY - 100, 'alien_walker');
            walker.setScale(2.5).setCollideWorldBounds(true).play('walker_walk').setVelocityX(-100).setBounce(0.2);
            walker.health = 3;
            const tints = [0xffffff, 0xffaaaa, 0xaaffaa, 0xaa00ff]; 
            walker.setTint(Phaser.Math.RND.pick(tints));
        }

        // Flyers
        if (!this.anims.exists('flyer_fly')) {
            this.anims.create({
                key: 'flyer_fly',
                frames: [
                    { key: 'alien_flyer_1' }, { key: 'alien_flyer_2' }, { key: 'alien_flyer_3' }, { key: 'alien_flyer_4' },
                    { key: 'alien_flyer_5' }, { key: 'alien_flyer_6' }, { key: 'alien_flyer_7' }, { key: 'alien_flyer_8' }
                ],
                frameRate: 12, repeat: -1
            });
        }
        for (let i = 0; i < 10; i++) {
            const x = Phaser.Math.Between(500, width - 200);
            const y = Phaser.Math.Between(200, 600);
            const flyer = this.enemies.create(x, y, 'alien_flyer_1');
            flyer.setScale(2);
            flyer.body.allowGravity = false;
            flyer.play('flyer_fly');
            flyer.setVelocityX(Phaser.Math.Between(-150, -50));
            flyer.health = 1;
            const tints = [0xffffff, 0xffcc00, 0xff00ff]; 
            flyer.setTint(Phaser.Math.RND.pick(tints));
        }
    }

    handlePlayerHit(player, enemy) {
        if (this.isAttacking) return;
        this.health -= 0.01;
        this.game.events.emit('updateHealth', this.health);
        this.cameras.main.shake(100, 0.005);
        if (this.health <= 0) this.scene.restart();
    }

    handleEnemyHit(projectile, enemy) {
        projectile.destroy();
        enemy.health--;
        if (enemy.health <= 0) {
            this.createExplosion(enemy.x, enemy.y);
            enemy.destroy();
            this.game.events.emit('updateScore', 150);
        }
    }

    checkMeleeHit() {
        const hitBox = {
            x: this.player.flipX ? this.player.x - 100 : this.player.x,
            y: this.player.y - 100,
            width: 100,
            height: 100
        };
        this.enemies.getChildren().forEach(enemy => {
            if (Phaser.Geom.Intersects.RectangleToRectangle(hitBox, enemy.getBounds())) {
                this.handleEnemyHit({ destroy: () => {} }, enemy);
            }
        });
    }

    createAnimations() {
        if (this.anims.exists('idle')) return;
        this.anims.create({ key: 'idle', frames: [ { key: 'chibi_soul_idle' } ], frameRate: 1, repeat: -1 });
        this.anims.create({ key: 'run', frames: [ { key: 'chibi_soul_forward' } ], frameRate: 1, repeat: -1 });
        this.anims.create({ key: 'jump_up', frames: [{ key: 'chibi_soul_jump_01', duration: 30 }, { key: 'chibi_soul_jump_02', duration: 30 }, { key: 'chibi_soul_jump_03', duration: 30 }, { key: 'chibi_soul_jump_04', duration: 100 }], frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'jump_fwd', frames: [{ key: 'chibi_soul_jump_fwd_01', duration: 30 }, { key: 'chibi_soul_jump_fwd_02', duration: 30 }, { key: 'chibi_soul_jump_fwd_03', duration: 30 }, { key: 'chibi_soul_jump_fwd_04', duration: 60 }, { key: 'chibi_soul_jump_fwd_05', duration: 60 }, { key: 'chibi_soul_jump_fwd_06', duration: 60 }], frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'jump_flip', frames: [{ key: 'chibi_soul_jump_flip_01', duration: 60 }, { key: 'chibi_soul_jump_flip_02', duration: 60 }, { key: 'chibi_soul_jump_flip_03', duration: 60 }, { key: 'chibi_soul_jump_flip_04', duration: 60 }, { key: 'chibi_soul_jump_flip_05', duration: 120 }], frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'jump_somersault', frames: [{ key: 'chibi_soul_jump_somersault_01', duration: 50 }, { key: 'chibi_soul_jump_somersault_02', duration: 50 }, { key: 'chibi_soul_jump_somersault_03', duration: 50 }, { key: 'chibi_soul_jump_somersault_04', duration: 70 }, { key: 'chibi_soul_jump_somersault_05', duration: 70 }], frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'fly_fast', frames: [{ key: 'chibi_soul_fly_01' }, { key: 'chibi_soul_fly_02' }, { key: 'chibi_soul_fly_03' }, { key: 'chibi_soul_fly_04' }, { key: 'chibi_soul_fly_05' }], frameRate: 10, repeat: -1 });
        this.anims.create({ key: 'hover', frames: [{ key: 'chibi_soul_hover_01' }, { key: 'chibi_soul_hover_02' }, { key: 'chibi_soul_hover_03' }, { key: 'chibi_soul_hover_04' }, { key: 'chibi_soul_hover_05' }, { key: 'chibi_soul_hover_06' }], frameRate: 10, repeat: -1 });
        this.anims.create({ key: 'punch_1', frames: [{ key: 'chibi_soul_punch_01', duration: 200 }], frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'punch_2', frames: [{ key: 'chibi_soul_punch_02', duration: 200 }], frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'punch_3', frames: [{ key: 'chibi_soul_punch_03_1', duration: 100 }, { key: 'chibi_soul_punch_03_2', duration: 150 }], frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'punch_4', frames: [{ key: 'chibi_soul_punch_04', duration: 300 }], frameRate: 10, repeat: 0 });
        let iceFrames = [];
        for(let i=1; i<=9; i++) { iceFrames.push({ key: `chibi_soul_ice_blast_0${i}`, duration: 50 }); }
        this.anims.create({ key: 'ice_blast', frames: iceFrames, frameRate: 20, repeat: 0 });
        this.anims.create({ key: 'sb_charge', frames: [{ key: 'chibi_soul_sb_charge_01', duration: 150 }, { key: 'chibi_soul_sb_charge_02', duration: 150 }, { key: 'chibi_soul_sb_charge_03', duration: 150 }], frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'sb_fire', frames: [{ key: 'chibi_soul_sb_fire_04', duration: 50 }, { key: 'chibi_soul_sb_fire_05', duration: 50 }, { key: 'chibi_soul_sb_fire_06', duration: 50 }], frameRate: 20, repeat: 0 });
        this.anims.create({ key: 'sb_cooldown', frames: [{ key: 'chibi_soul_sb_cooldown_07', duration: 80 }, { key: 'chibi_soul_sb_cooldown_08', duration: 80 }], frameRate: 10, repeat: 0 });
        this.anims.create({ key: 'sb_projectile', frames: [{ key: 'chibi_soul_sb_proj_01' }, { key: 'chibi_soul_sb_proj_02' }, { key: 'chibi_soul_sb_proj_03' }, { key: 'chibi_soul_sb_proj_04' }], frameRate: 15, repeat: -1 });
        this.anims.create({ key: 'special_attack', frames: [{ key: 'chibi_soul_special_attack_01', duration: 100 }, { key: 'chibi_soul_special_attack_02', duration: 100 }, { key: 'chibi_soul_special_attack_03', duration: 100 }, { key: 'chibi_soul_special_attack_04', duration: 200 }], frameRate: 10, repeat: 0 });
    }

    fireIceProjectile() {
        const p = this.projectiles.create(this.player.x + (this.player.flipX ? -50 : 50), this.player.y - 80, 'chibi_soul_ice_projectile');
        p.body.allowGravity = false; p.setVelocityX(this.player.flipX ? -800 : 800); p.setFlipX(this.player.flipX);
        this.time.delayedCall(2000, () => p.destroy());
    }

    fireSpecialProjectile() {
        const p = this.projectiles.create(this.player.x + (this.player.flipX ? -90 : 90), this.player.y - 100, 'chibi_soul_sb_proj_01');
        p.body.allowGravity = false; p.setScale(1.75); p.setVelocityX(this.player.flipX ? -700 : 700); p.setFlipX(this.player.flipX);
        p.play('sb_projectile');
        this.time.delayedCall(3000, () => p.destroy());
    }

    fireGroundProjectile() {
        const spawnX = this.player.x + (this.player.flipX ? -60 : 60);
        const spawnY = this.player.y - 20; 
        const p = this.projectiles.create(spawnX, spawnY, 'chibi_soul_special_projectile');
        p.body.allowGravity = false; p.setVelocityX(this.player.flipX ? -700 : 700); p.setFlipX(this.player.flipX);
        this.time.delayedCall(800, () => { if(p.active) { this.createExplosion(p.x, p.y); p.destroy(); } });
    }

    createExplosion(x, y) {
        const exp = this.add.image(x, y, 'chibi_soul_special_explosion').setScale(1.5);
        this.tweens.add({ targets: exp, alpha: 0, scale: 2.0, duration: 300, onComplete: () => exp.destroy() });
    }

    performPunch() {
        const now = this.time.now;
        if (now - this.lastPunchTime < this.comboWindow) {
            this.comboCount++;
            if (this.comboCount > 4) this.comboCount = 1;
        } else {
            this.comboCount = 1;
        }
        this.lastPunchTime = now;
        this.isAttacking = true;
        this.player.setVelocityX(0);
        if (!this.player.body.blocked.down && !this.isFlying) {
            this.player.setVelocityY(0);
            this.player.body.allowGravity = false;
        }
        this.player.play(`punch_${this.comboCount}`);
        this.game.events.emit('showCombo', this.comboCount);
    }

    performIceBlast() {
        this.isAttacking = true;
        this.player.setVelocityX(0);
        if (!this.player.body.blocked.down && !this.isFlying) {
            this.player.setVelocityY(0);
            this.player.body.allowGravity = false;
        }
        this.player.play('ice_blast');
    }

    performSpecialBlast() {
        this.isAttacking = true;
        this.player.setVelocityX(0);
        if (!this.player.body.blocked.down && !this.isFlying) {
            this.player.setVelocityY(0);
            this.player.body.allowGravity = false;
        }
        this.player.play('sb_charge');
    }

    performSpecialGround() {
        if (!this.player.body.blocked.down) return;
        this.isAttacking = true;
        this.player.setVelocityX(0);
        this.player.play('special_attack');
    }

    update() {
        if (!this.player || !this.cursors) return;

        const camX = this.cameras.main.scrollX;
        this.bgBack.tilePositionX = camX * 0.1;
        this.bgMid.tilePositionX = camX * 0.3;
        this.bgNear.tilePositionX = camX * 0.6;

        const animKey = this.player.anims.currentAnim ? this.player.anims.currentAnim.key : 'idle';
        if (animKey === 'run') { this.player.body.setOffset(38, 10); } 
        else { this.player.body.setOffset(12, 33); }

        if (!this.isAttacking) {
            if (Phaser.Input.Keyboard.JustDown(this.keyZ)) this.performPunch();
            else if (Phaser.Input.Keyboard.JustDown(this.keyX)) this.performIceBlast();
            else if (Phaser.Input.Keyboard.JustDown(this.keyC)) this.performSpecialGround();
            else if (Phaser.Input.Keyboard.JustDown(this.keyE)) this.performSpecialBlast();
        }

        if (this.isAttacking) return; 

        if (this.cursors.shift.isDown && !this.isFlying) {
            this.isFlying = true;
            this.player.body.allowGravity = false;
            this.player.setVelocityY(0);
            this.currentFlySpeed = 200;
        } else if (!this.cursors.shift.isDown && this.isFlying) {
            this.isFlying = false;
            this.player.body.allowGravity = true;
        }

        if (this.isFlying) {
            let mX = 0; let mY = 0;
            if (this.cursors.left.isDown) mX = -1; else if (this.cursors.right.isDown) mX = 1;
            if (this.cursors.up.isDown) mY = -1; else if (this.cursors.down.isDown) mY = 1;

            if (mX !== 0 || mY !== 0) {
                this.currentFlySpeed = Phaser.Math.Clamp(this.currentFlySpeed + this.flyAcceleration, 200, this.maxFlySpeed);
            } else { this.currentFlySpeed = Phaser.Math.Clamp(this.currentFlySpeed - 4, 200, this.maxFlySpeed); }

            this.player.body.velocity.x = Phaser.Math.Linear(this.player.body.velocity.x, mX * this.currentFlySpeed, 0.1);
            this.player.body.velocity.y = Phaser.Math.Linear(this.player.body.velocity.y, mY * this.currentFlySpeed, 0.1);

            if (Math.abs(this.player.body.velocity.x) > 700) this.player.play('fly_fast', true);
            else if (Math.abs(this.player.body.velocity.x) > 50) this.player.play('run', true);
            else this.player.play('hover', true);
            
            if (Math.abs(this.player.body.velocity.x) > 50) this.player.flipX = this.player.body.velocity.x < 0;

        } else {
            const speed = 400;
            const jumpSpeed = 600;
            const onG = this.player.body.blocked.down || this.player.body.touching.down;

            if (this.cursors.left.isDown) {
                this.player.setVelocityX(-speed); this.player.flipX = true;
                if (onG) this.player.play('run', true);
            } else if (this.cursors.right.isDown) {
                this.player.setVelocityX(speed); this.player.flipX = false;
                if (onG) this.player.play('run', true);
            } else {
                this.player.setVelocityX(0);
                if (onG) this.player.play('idle', true);
            }

            const jumpP = Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.keySpace);
            if (jumpP && onG) {
                this.player.setVelocityY(-jumpSpeed); this.jumpCount = 1;
                this.player.play(Math.abs(this.player.body.velocity.x) > 50 ? 'jump_fwd' : 'jump_up');
            } else if (jumpP && this.jumpCount < 2) {
                this.player.setVelocityY(-jumpSpeed * 0.9); this.jumpCount = 2;
                this.player.play(Math.abs(this.player.body.velocity.x) > 50 ? 'jump_somersault' : 'jump_flip');
            }
        }
    }
}
