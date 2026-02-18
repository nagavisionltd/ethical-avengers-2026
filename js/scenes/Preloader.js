export default class Preloader extends Phaser.Scene {
    constructor() {
        super('preloader');
        console.log("Preloader Constructed");
    }

    preload() {
        console.log("Preloading assets...");
        
        // --- CORE CHARACTER ---
        this.load.image('chibi_soul_idle', 'players/CHIBI_SOUL/idle.png');
        this.load.image('chibi_soul_forward', 'players/CHIBI_SOUL/forward.png');

        // --- UI & MENUS ---
        this.load.image('home_bg', 'home_screen_bg.png');

        // --- ENEMIES ---
        this.load.spritesheet('alien_walker', 'enemies/alien-walking-enemy/PNG/alien-enemy-walk.png', { frameWidth: 57, frameHeight: 42 });
        for (let i = 1; i <= 8; i++) {
            this.load.image(`alien_flyer_${i}`, `enemies/alien-flying-enemy/sprites/alien-enemy-flying${i}.png`);
        }

        // --- ENVIRONMENT (Junk Wastelands) ---
        this.load.image('junk_back', 'level-assets/Junk Wastelands Files/layers/back.png');
        this.load.image('junk_mid', 'level-assets/Junk Wastelands Files/layers/middle.png');
        this.load.image('junk_near', 'level-assets/Junk Wastelands Files/layers/near.png');
        // Load as spritesheet for tiling
        this.load.spritesheet('junk_tiles', 'level-assets/Junk Wastelands Files/layers/tileset.png', { frameWidth: 32, frameHeight: 32 });

        // --- ENVIRONMENT (Mars) ---
        this.load.image('mars_back', 'level-assets/Mars-level/PNG/back.png');
        this.load.image('mars_mid', 'level-assets/Mars-level/PNG/middle.png');
        this.load.image('mars_near', 'level-assets/Mars-level/PNG/near.png');
        // Load Sliced Floor Assets
        for (let i = 1; i <= 6; i++) {
            const f = i.toString().padStart(3, '0');
            this.load.image(`mars_floor_${f}`, `level-assets/Mars-level/PNG/mars_floor_${f}.png`);
        }

        // --- PROPS (Mars) ---
        const marsPropPath = 'level-assets/Mars-level/PNG/Props/';
        this.load.image('mars_crystal_1', marsPropPath + 'crystal-1.png');
        this.load.image('mars_crystal_2', marsPropPath + 'crystal-2.png');
        this.load.image('mars_plant_1', marsPropPath + 'plant-1.png');
        this.load.image('mars_plant_2', marsPropPath + 'plant-2.png');

        // --- JUMP ANIMATIONS ---
        for (let i = 1; i <= 4; i++) {
            const frameNum = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_jump_${frameNum}`, `players/CHIBI_SOUL/jump/jump up/jump_up_${frameNum}.png`);
        }
        for (let i = 1; i <= 6; i++) {
            const frameNum = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_jump_fwd_${frameNum}`, `players/CHIBI_SOUL/jump/jump+movement/jump_up_${frameNum}.png`);
        }
        for (let i = 1; i <= 4; i++) {
            const frameNum = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_jump_flip_${frameNum}`, `players/CHIBI_SOUL/jump/jump_flip/jump_flip_${frameNum}.png`);
        }
        this.load.image(`chibi_soul_jump_flip_05`, `players/CHIBI_SOUL/jump/jump_flip/jump_flip_05_land.png`);
        for (let i = 1; i <= 5; i++) {
            const frameNum = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_jump_somersault_${frameNum}`, `players/CHIBI_SOUL/jump/jump_somersault/jump_somersault_${frameNum}.png`);
        }

        // --- FLIGHT ---
        for (let i = 1; i <= 5; i++) {
            const frameNum = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_fly_${frameNum}`, `players/CHIBI_SOUL/fly/fly_fast_${frameNum}.png`);
        }
        for (let i = 1; i <= 6; i++) {
            const frameNum = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_hover_${frameNum}`, `players/CHIBI_SOUL/hover/hover_${frameNum}.png`);
        }

        // --- COMBAT (Punch Combo) ---
        this.load.image('chibi_soul_punch_01', 'players/CHIBI_SOUL/attack/punch_combo/hit1/punch_01.png');
        this.load.image('chibi_soul_punch_02', 'players/CHIBI_SOUL/attack/punch_combo/hit2/punch_02.png');
        this.load.image('chibi_soul_punch_03_1', 'players/CHIBI_SOUL/attack/punch_combo/hit3/punch_3_1.png');
        this.load.image('chibi_soul_punch_03_2', 'players/CHIBI_SOUL/attack/punch_combo/hit3/punch_3_2.png');
        this.load.image('chibi_soul_punch_04', 'players/CHIBI_SOUL/attack/punch_combo/hit4/punch_4.png');

        // --- ICE BLAST ---
        for (let i = 1; i <= 9; i++) {
            const frameNum = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_ice_blast_${frameNum}`, `players/CHIBI_SOUL/attack/ice_blast/ice_blast_${frameNum}.png`);
        }
        this.load.image('chibi_soul_ice_projectile', 'players/CHIBI_SOUL/attack/ice_blast/ice_projectile.png');

        // --- SPECIAL BLAST (Mega) ---
        for (let i = 1; i <= 3; i++) {
            const f = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_sb_charge_${f}`, `players/CHIBI_SOUL/attack/special_blast_attack/charge/special_blast_attack_${f}.png`);
        }
        for (let i = 4; i <= 6; i++) {
            const f = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_sb_fire_${f}`, `players/CHIBI_SOUL/attack/special_blast_attack/fire/special_blast_attack_${f}.png`);
        }
        for (let i = 7; i <= 8; i++) {
            const f = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_sb_cooldown_${f}`, `players/CHIBI_SOUL/attack/special_blast_attack/cooldown/special_blast_attack_${f}.png`);
        }
        for (let i = 1; i <= 4; i++) {
            const f = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_sb_proj_${f}`, `players/CHIBI_SOUL/attack/special_blast_attack/special_blast_projectile_animation/special_blast_attack_projectile_${f}.png`);
        }

        // --- GROUND SPECIAL (C Key) ---
        for (let i = 1; i <= 4; i++) {
            const f = i.toString().padStart(2, '0');
            this.load.image(`chibi_soul_special_attack_${f}`, `players/CHIBI_SOUL/attack/special_attack/special_attack_${f}.png`);
        }
        this.load.image('chibi_soul_special_projectile', 'players/CHIBI_SOUL/attack/special_attack/special_attack_projectile.png');
        this.load.image('chibi_soul_special_explosion', 'players/CHIBI_SOUL/attack/special_attack/special_attack_explosion.png');
    }

    create() {
        console.log("Preloading complete. Starting Home Screen...");
        this.scene.start('homescreen');
    }
}
