import { _decorator, Component, Vec3, input, Input, EventMouse, Animation, Node, find,
    Color, RealCurve, math, RigidBody, SkeletalAnimation, BoxCollider, director, 
    ITriggerEvent, tween, instantiate, AnimationClip } from 'cc';
import { Common } from './common';    
const { ccclass, property } = _decorator;

@ccclass('plot')
export class plot extends Component {
    start() {
        this._spawnPlots();
    }

    update(deltaTime: number) {
        
    }

    private _spawnPlots() {
        Common.playAnimation('MainTerrain/Plots/left/Plot', 0.0);
        Common.playAnimation('MainTerrain/Plots/left/Plot_003', 0.2);
        Common.playAnimation('MainTerrain/Plots/left/Plot_005', 0.4);
        Common.playAnimation('MainTerrain/Plots/left/Plot-007', 0.6);
        Common.playAnimation('MainTerrain/Plots/left/Plot-009', 0.8);

        Common.playAnimation('MainTerrain/Plots/right/Plot_001', 0.0);
        Common.playAnimation('MainTerrain/Plots/right/Plot_002', 0.2);
        Common.playAnimation('MainTerrain/Plots/right/Plot_004', 0.4);
        Common.playAnimation('MainTerrain/Plots/right/Plot-006', 0.6);
        Common.playAnimation('MainTerrain/Plots/right/Plot-008', 0.8);
    }

}

