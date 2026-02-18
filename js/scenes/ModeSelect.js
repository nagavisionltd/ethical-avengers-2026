export default class ModeSelect extends Phaser.Scene {
    constructor() {
        super('modeselect');
    }

    create() {
        const { width, height } = this.scale;

        // Background (Reuse home bg but darker)
        this.add.image(width / 2, height / 2, 'home_bg').setDisplaySize(width, height).setTint(0x666666);

        // Title
        this.add.text(width / 2, height * 0.15, 'SELECT MODE', {
            fontSize: '48px',
            fontStyle: 'bold',
            color: '#00ffff',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);

        // Options
        this.options = ['ARCADE', 'STORY', 'VS'];
        this.currentSelection = 0;
        this.menuItems = [];

        // Create Text Objects
        for (let i = 0; i < this.options.length; i++) {
            const y = height * 0.4 + (i * 80);
            const text = this.add.text(width / 2, y, this.options[i], {
                fontSize: '32px',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            }).setOrigin(0.5);
            
            this.menuItems.push(text);
        }

        // Placeholder Text for inactive modes
        this.infoText = this.add.text(width / 2, height * 0.8, '', {
            fontSize: '24px',
            color: '#ff0000',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        this.updateMenu();

        // Inputs
        this.input.keyboard.on('keydown-UP', () => {
            this.changeSelection(-1);
        });
        this.input.keyboard.on('keydown-DOWN', () => {
            this.changeSelection(1);
        });
        this.input.keyboard.on('keydown-ENTER', () => {
            this.selectMode();
        });
        this.input.keyboard.on('keydown-SPACE', () => {
            this.selectMode();
        });
        this.input.keyboard.on('keydown-Z', () => {
            this.selectMode();
        });
    }

    changeSelection(change) {
        this.currentSelection += change;
        if (this.currentSelection < 0) this.currentSelection = this.options.length - 1;
        if (this.currentSelection >= this.options.length) this.currentSelection = 0;
        this.updateMenu();
    }

    updateMenu() {
        this.menuItems.forEach((item, index) => {
            if (index === this.currentSelection) {
                item.setColor('#ffff00'); // Yellow for selected
                item.setScale(1.2);
            } else {
                item.setColor('#ffffff');
                item.setScale(1.0);
            }
        });
        this.infoText.setText(''); // Clear warning
    }

    selectMode() {
        const mode = this.options[this.currentSelection];
        
        if (mode === 'ARCADE') {
            console.log("Starting Arcade Mode...");
            this.scene.start('characterselect'); 
        } else {
            this.infoText.setText('MODE LOCKED (COMING SOON)');
        }
    }
}
