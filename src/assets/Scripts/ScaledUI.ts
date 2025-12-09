import { _decorator, Component, Node, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('ScaledUI')
export class ScaledUI extends Component {

    @property({ type: Vec3 })
    scaleMultiplier: Vec3 = new Vec3(1, 1, 1);

    start() {
    }

    updateScale(scale) {
        this.node.scale = new Vec3(scale, scale, scale).multiply(this.scaleMultiplier);
    }

    update(deltaTime: number) {
        
    }
}


