export default class HomeScreen extends Phaser.Scene {
    constructor() {
        super('homescreen');
        console.log("HomeScreen Constructed");
    }

    create() {
        const { width, height } = this.scale;

        // Background
        this.add.image(width / 2, height / 2, 'home_bg').setDisplaySize(width, height);

        // Title Text
        this.add.text(width / 2, height * 0.3, 'ETHICAL AVENGERS', {
            fontFamily: '"Press Start 2P", "Courier New", monospace', // Use pixel font if available
            fontSize: '64px',
            fontStyle: 'bold',
            color: '#00ffff',
            stroke: '#000000',
            strokeThickness: 8,
            shadow: { offsetX: 4, offsetY: 4, color: '#000', blur: 0, stroke: true, fill: true }
        }).setOrigin(0.5);

        // "Press Start" Text (Blinking)
        const pressStartText = this.add.text(width / 2, height * 0.7, 'PRESS START', {
            fontFamily: '"Press Start 2P", "Courier New", monospace',
            fontSize: '32px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        this.tweens.add({
            targets: pressStartText,
            alpha: 0,
            duration: 800,
            ease: 'Power2',
            yoyo: true,
            repeat: -1
        });

        // Input
        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.start('modeselect');
        });
        this.input.keyboard.once('keydown-ENTER', () => {
            this.scene.start('modeselect');
        });
    }
}
