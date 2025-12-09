import { _decorator, Camera, Color, Component, director, EventTouch, Animation, find, Input, input, inverseLerp, lerp, log, Material, math, Node, Quat, screen, Size, tween, UIOpacity, UITransform, Vec3, Widget, Button } from 'cc';
import eventBus from './event_bus';
import { ScaledUI } from './ScaledUI';

const { ccclass, property } = _decorator;

export enum gameEvents {
    playerIsDead = "playerIsDead",
}

export enum gameCommands {
    restartLevel =  "restartLevel",
    restartGame =  "restartGame",
    shakeCamera =  "shakeCamera",
}

@ccclass('game_manager')
export class game_manager extends Component {

    static livesToRestartGame: number = 4;
    private lives: number = 0;
    private _ui: Node;
    private screenProportion: number = 1;
    private uiScale: number = 1;

    start() {
        this.lives = game_manager.livesToRestartGame;
        eventBus.on(gameCommands.restartLevel, this.onRestartLevel, this);
    
        this._ui = find('UI');
        this.onWindowResize(screen.windowSize.width, screen.windowSize.height);
        this._ui.getComponentsInChildren(Widget).forEach(widget => {
            widget.updateAlignment();
        });
        
        screen.on('window-resize', this.onWindowResize, this);
    }

    onRestartLevel() {
        this.lives--;

        if(this.lives <= 0){
            this.lives = game_manager.livesToRestartGame;
            eventBus.emit(gameCommands.restartGame);
        }
    }

    onWindowResize(width: number, height: number) {
        this.screenProportion = width / height;
        if (this.screenProportion < 1) this.uiScale = 1 / this.screenProportion;
        else this.uiScale = this.screenProportion;

        const uiTransform = this._ui.getComponent(UITransform);
        if (width >= height) {
            uiTransform.contentSize = new Size(1920 * this.screenProportion, 1920)
        }
        else {
            uiTransform.contentSize = new Size(1920, 1920 / this.screenProportion);
        }

        this._ui.getComponentInChildren(Camera).orthoHeight = uiTransform.contentSize.height / 2;

        const scaledElements = director.getScene().getComponentsInChildren(ScaledUI);
        scaledElements.forEach(scaledElement => {
            scaledElement.updateScale(this.uiScale);
        })
    }
}