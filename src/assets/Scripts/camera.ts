import { _decorator, Component, Node, rendering, tween, postProcess,Animation,Vec3,find } from 'cc';
const { ccclass, property } = _decorator;
import eventBus from './event_bus';
import {gameEvents, gameCommands} from './game_manager';


@ccclass('camera')
export class camera extends Component {
    fadeColorGrading() {
        const colorGrading = this.getComponent(postProcess.ColorGrading);
        
        tween(colorGrading)
            .delay(0.5)
            .to(0.5, { contribute: 1 })
            .start();
    }

    resetColorGrading() {
        const colorGrading = this.getComponent(postProcess.ColorGrading);
        
        tween(colorGrading)
            .to(0.05, { contribute: 0 })
            .start();
    }

    onResetGame() {
        this.resetColorGrading();
        let  a = this.node.getComponent(Animation);
        a.play();

        find("UI/jumpIntroLabel").getComponent(Animation).play();
    }

    start() {
        eventBus.on(gameEvents.playerIsDead, this.fadeColorGrading, this);
        eventBus.on(gameCommands.restartLevel, this.resetColorGrading, this);
        eventBus.on(gameCommands.restartGame, this.onResetGame, this);
        eventBus.on(gameCommands.shakeCamera, ()=> this.shakeCamera(0.3, 0.4), this);
    }

    shakeCamera( duration: number, intensity: number) {
        const originalPosition = this.node.worldPosition.clone(); // Save original world position
        let tmp = originalPosition.clone();
        console.log("original camera position", originalPosition);
        const shakeTime = 0.05; // Interval for each shake step
    
        let elapsedTime = 0;
    
        const updateShake = () => {
            if (elapsedTime < duration) {
                // Create a random offset for the shake
                const randomOffset = new Vec3(
                    (Math.random() - 0.5) * intensity,
                    (Math.random() - 0.5) * intensity,
                    0
                );
                // Apply the offset
                this.node.setWorldPosition(originalPosition.add(randomOffset));
                elapsedTime += shakeTime;
                // Schedule the next shake
                setTimeout(updateShake, shakeTime * 1000);
            } else {
                // Reset to the original position after shaking
                console.log("original camera position set back", originalPosition);
                this.node.setWorldPosition(tmp);
            }
        };
    
        updateShake();    
    }    
}

