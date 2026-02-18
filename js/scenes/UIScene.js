export default class UIScene extends Phaser.Scene {
    constructor() {
        super('uiscene');
    }

    create() {
        // Health Bar Container
        this.healthBarBg = this.add.rectangle(50, 50, 200, 20, 0x000000).setOrigin(0, 0.5).setScrollFactor(0);
        this.healthBar = this.add.rectangle(50, 50, 200, 20, 0x00ff00).setOrigin(0, 0.5).setScrollFactor(0);
        this.add.rectangle(50, 50, 200, 20).setStrokeStyle(2, 0xffffff).setOrigin(0, 0.5).setScrollFactor(0);

        // Score / Combo
        this.score = 0;
        this.scoreText = this.add.text(1200, 50, 'SCORE: 0', {
            fontSize: '24px', fontFamily: 'Courier New', color: '#fff', stroke: '#000', strokeThickness: 4
        }).setOrigin(1, 0.5).setScrollFactor(0);

        this.comboText = this.add.text(1200, 80, '', {
            fontSize: '32px', fontFamily: 'Impact', color: '#ffcc00', stroke: '#000', strokeThickness: 4
        }).setOrigin(1, 0.5).setScrollFactor(0);

        // Listen for global game events
        this.game.events.on('updateScore', this.updateScore, this);
        this.game.events.on('updateHealth', this.updateHealth, this);
        this.game.events.on('showCombo', this.showCombo, this);
        
        // Cleanup on shutdown
        this.events.on('shutdown', () => {
            this.game.events.off('updateScore', this.updateScore);
            this.game.events.off('updateHealth', this.updateHealth);
            this.game.events.off('showCombo', this.showCombo);
        });
    }

    updateScore(points) {
        this.score += points;
        this.scoreText.setText('SCORE: ' + this.score);
    }

    updateHealth(percent) {
        this.healthBar.width = 200 * Phaser.Math.Clamp(percent, 0, 1);
        if (percent < 0.3) this.healthBar.fillColor = 0xff0000;
        else if (percent < 0.6) this.healthBar.fillColor = 0xffff00;
        else this.healthBar.fillColor = 0x00ff00;
    }

    showCombo(count) {
        if (count > 1) {
            this.comboText.setText(`${count} HIT!`);
            this.comboText.setAlpha(1);
            this.tweens.add({ targets: this.comboText, scale: 1.5, duration: 100, yoyo: true });
        } else {
            this.comboText.setAlpha(0);
        }
    }
}
