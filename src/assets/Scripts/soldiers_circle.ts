import { _decorator, Component, Vec3, input, Input, EventMouse, Animation, Node, find,
    Color, RealCurve, math, RigidBody, SkeletalAnimation, BoxCollider, director, 
    ITriggerEvent, tween, instantiate, AnimationClip } from 'cc';
import { Common } from './common';    
const { ccclass, property } = _decorator;

@ccclass('soldiers_circle')
export class soldiers_circle extends Component {
    start() {
    this._spawnFirstLineOfSoldiers();
    }

    update(deltaTime: number) {
        
    }

    private _spawnFirstLineOfSoldiers() {
        let s1 = director.getScene().getChildByPath("red_soldiers_circle/soldiers_circle");
        let aName = 'soldiers_circle';

        let delta = 0.03;
        Common.playAnimationByName(s1, 0, aName);
        Common.playAnimationByName(Common.cloneNode(s1), delta, aName);
        Common.playAnimationByName(Common.cloneNode(s1), delta*2, aName);
        Common.playAnimationByName(Common.cloneNode(s1), delta*3, aName);

        //second group of soldiers
        let shift = 0.5;
        Common.playAnimationByName(Common.cloneNode(s1), shift + 0, aName);
        Common.playAnimationByName(Common.cloneNode(s1), shift + delta, aName);
        Common.playAnimationByName(Common.cloneNode(s1), shift + delta*2, aName);
        Common.playAnimationByName(Common.cloneNode(s1), shift + delta*3, aName);
    }

}

