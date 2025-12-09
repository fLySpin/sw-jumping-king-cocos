import { _decorator, Component, Node, Animation, UITransform, randomRange,Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('jump_exclamation')
export class jump_exclamation extends Component {
    private _x:number;
    private _y:number;
    start() {
        this.scheduleAnimation();
        this._x =this.node.position.x;
        this._y =this.node.position.y;
    }
    scheduleAnimation() {
        const randomDelta = 3 * Math.random(); 
        const interval = 1 + randomDelta; 
        this.scheduleOnce(() => {
            this.node.setPosition(new Vec3(this._x + randomRange(-80, 80), this._y + randomRange(10, 80), 100*randomRange(0, 1)));
    
            this.PlayLabelAnimation();
            this.PlayRingAnimation();
            this.scheduleAnimation(); 
        }, interval);
    }

    PlayLabelAnimation() {
        const anim = this.node.getComponent(Animation);
        anim.play();
    }

    PlayRingAnimation() {
        const n = this.node.getChildByName('white_ring');
        const anim = n.getComponent(Animation);
        anim.play();
    }

    update(deltaTime: number) {
        
    }
}

