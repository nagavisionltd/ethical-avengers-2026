export default class CharacterSelect extends Phaser.Scene {
    constructor() {
        super('characterselect');
    }

    create() {
        const { width, height } = this.scale;

        // Background
        this.add.image(width / 2, height / 2, 'home_bg').setDisplaySize(width, height).setTint(0x444444);

        // Title
        this.add.text(width / 2, height * 0.1, 'SELECT YOUR HERO', {
            fontSize: '48px',
            fontStyle: 'bold',
            color: '#00ff00',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);

        // Character List
        this.chars = [
            { name: 'CHIBI SOUL', key: 'chibi_soul_idle', scale: 1 },
            { name: 'LOCKED', key: 'chibi_soul_idle', scale: 1, tint: 0x000000 },
            { name: 'LOCKED', key: 'chibi_soul_idle', scale: 1, tint: 0x000000 }
        ];
        
        this.currentIndex = 0;
        this.portraits = [];

        // Draw Portraits
        const spacing = 300;
        const startX = (width / 2) - ((this.chars.length - 1) * spacing) / 2;

        this.chars.forEach((char, i) => {
            const x = startX + (i * spacing);
            const y = height / 2;

            // Portrait Container
            const container = this.add.container(x, y);

            // Portrait BG
            const pBg = this.add.rectangle(0, 0, 200, 300, 0x222222).setStrokeStyle(4, 0xffffff);
            container.add(pBg);

            // Sprite Preview
            const sprite = this.add.sprite(0, 50, char.key).setScale(char.scale);
            if (char.tint) sprite.setTint(char.tint);
            container.add(sprite);

            // Name
            const nameText = this.add.text(0, -120, char.name, {
                fontSize: '20px',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 3
            }).setOrigin(0.5);
            container.add(nameText);

            this.portraits.push({ container, bg: pBg, data: char });
        });

        this.updateSelection();

        // Inputs
        this.input.keyboard.on('keydown-LEFT', () => this.changeSelection(-1));
        this.input.keyboard.on('keydown-RIGHT', () => this.changeSelection(1));
        this.input.keyboard.on('keydown-ENTER', () => this.confirmSelection());
        this.input.keyboard.on('keydown-SPACE', () => this.confirmSelection());
        this.input.keyboard.on('keydown-Z', () => this.confirmSelection());
    }

    changeSelection(dir) {
        this.currentIndex += dir;
        if (this.currentIndex < 0) this.currentIndex = this.chars.length - 1;
        if (this.currentIndex >= this.chars.length) this.currentIndex = 0;
        this.updateSelection();
    }

    updateSelection() {
        this.portraits.forEach((p, i) => {
            if (i === this.currentIndex) {
                p.bg.setStrokeStyle(6, 0xffff00); // Highlight
                p.container.setScale(1.1);
            } else {
                p.bg.setStrokeStyle(4, 0xffffff);
                p.container.setScale(1.0);
            }
        });
    }

    confirmSelection() {
        const char = this.chars[this.currentIndex];
        if (char.name === 'LOCKED') {
            // Shake effect or sound
            this.cameras.main.shake(100, 0.01);
            return;
        }
        
        console.log(`Selected: ${char.name}`);
        this.scene.start('level1', { char: char.name }); // Pass data if needed
    }
}
