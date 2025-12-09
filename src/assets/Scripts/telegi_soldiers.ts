import { _decorator, Component, Vec3, input, Input, EventMouse, Animation, Node, find,
    Color, RealCurve, math, RigidBody, SkeletalAnimation, BoxCollider, director, 
    ITriggerEvent, tween, instantiate, AnimationClip } from 'cc';
import { Common, MovementDirection } from './common';    
const { ccclass, property } = _decorator;

@ccclass('telegi_soldiers')
export class telegi_soldiers extends Component {
    start() {
        this._spawnTelegiAndSoldiers(MovementDirection.Left);
        this._spawnTelegiAndSoldiers(MovementDirection.Right);
    }

    update(deltaTime: number) {
        
    }

    private _spawnTelegiAndSoldiers(movementDirection: MovementDirection ) {
        let sufix = movementDirection === MovementDirection.Left ? "left" : "right";

        let soldier = director.getScene().getChildByPath("MainTerrain/Telegi_soldiers/" + sufix + "/red_soldier_2");
        let telega = director.getScene().getChildByPath("MainTerrain/Telegi_soldiers/" + sufix + "/telega");
        let aName = 'telegi_soldiers_' + sufix;
        
        let fix_factor = 1.2;
        let s_dist = -0.015 * fix_factor;
        let start = 0;
        //telega
        Common.playAnimationByName(telega, start, aName);

        start += -0.07 * fix_factor;
        Common.playAnimationByName(soldier, start + s_dist * 0, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 1, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 2, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 3, aName);

        start += -0.1 * fix_factor;
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 0, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 1, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 2, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 3, aName);

        //telega
        start += -0.13 * fix_factor;
        Common.playAnimationByName(Common.cloneNode(telega), start, aName);

        start += -0.07 * fix_factor;
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 0, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 1, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 2, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 3, aName);
        start += -0.1 * fix_factor;
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 0, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 1, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 2, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 3, aName);
        start += -0.1 * fix_factor;
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 0, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 1, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 2, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 3, aName);
        start += -0.1 * fix_factor;
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 0, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 1, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 2, aName);
        Common.playAnimationByName(Common.cloneNode(soldier), start + s_dist * 3, aName);
    }

}

