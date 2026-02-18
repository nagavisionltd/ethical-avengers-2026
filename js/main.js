import Preloader from './scenes/Preloader.js';
import HomeScreen from './scenes/HomeScreen.js';
import ModeSelect from './scenes/ModeSelect.js';
import CharacterSelect from './scenes/CharacterSelect.js';
import Level1 from './scenes/Level1.js';
import Level2 from './scenes/Level2.js';
import UIScene from './scenes/UIScene.js';

const config = {
    type: Phaser.AUTO,
    width: 1280,
    height: 720,
    parent: 'game-container', 
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 800 },
            debug: false
        }
    },
    scene: [Preloader, HomeScreen, ModeSelect, CharacterSelect, Level1, Level2, UIScene]
};

const game = new Phaser.Game(config);
