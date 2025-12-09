import { _decorator, Component, Vec3, input, Input, EventMouse, Animation, Node, find,
    Color, RealCurve, math, RigidBody, SkeletalAnimation, BoxCollider, director, 
    ITriggerEvent, tween, instantiate, AnimationClip, Tween,
    ParticleSystem, UIOpacity, 
    primitives, utils, MeshRenderer, Material, Mesh,
    Camera, UITransform, Rect, view,
    EventTouch, Vec2, geometry, Mat4} from 'cc';

const { ccclass, property, type } = _decorator;

import eventBus from './event_bus';
import {gameCommands, gameEvents} from './game_manager';
import {SoundManager} from './sound_manager';

enum EventSrc {
    Bridge = "Bridge",
    player = "player",
    river = "river",
    river_1 = "river_1",
    river_2 = "river_2",
    river_3 = "river_2",
    Plot = "Plot",
    Box = "Box",
    SK_Knight = "SK_Knight",
    Telega = "Telega",
    Plot_003 = "Plot_003",
    Plot_005 = "Plot_005",
    Plot_001 = "Plot_001",
    Plot_002 = "Plot_002",
    Plot_004 = "Plot_004",
    CheckPoint = "CheckPoint",
    Ramp = "ramp",
    SmallWall = "SmallWall",
    SM_CastleWall = "SM_CastleWall",
    boundaries = "boundaries",
}

enum EventType {
    Enter = 'onTriggerEnter',
    Stay = 'onTriggerStay',
    Exit = 'onTriggerExit',
}

export enum playerState {
    start = 0,

    notOnThePlatform_and_inTheGame = 10,
    jumpInProgress = 11,
    onMovingPlatform = 12,
    onStaticPlatform = 13,
    onCheckPoint = 14,
    
    TerminalStatesSeparator = 400,
    inWater = 401,
    hitByKnight = 402,
    hitByTelega = 403,
    hitByWall = 404,
    hitByScreenBorder = 405,
}


@ccclass("Player")
export class Player extends Component {    
    @property(RealCurve)
    public jumpVelocityCurve:RealCurve = new RealCurve();
        
    private _movingPlatformNode: Node | null = null;
    private _movingPlatformX_onPreviousFrame: number = 0;
    private _state:playerState = playerState.start;
    private _jumpTweenUp : Tween | null = null;
    private _jumpTweenDown : Tween | null = null;
    private _gameGroundLevel: number = 0;
    private _gameStep: number = 0;
    private static checkPointStep = 7;
    private static checkPointX = 3.159;
    private static initialX = 0;
    private _grid: number[] = [
        10.063,
        8.519,
        6.764,
        5.21,
        3.656,
        2.053,
        0.013,
        -2.221,
        -3.775,
        -5.346,
        -6.918,
        -8.49,
        -10.062,
        -11.532,
        -12.901,
        -14.601,
        //in the castle
        -14.601, -16.301, -18.001, -19.701, -21.401, -23.101, -24.801, -26.501, -28.201, -29.901
    ];

    @property(Camera)
    camera: Camera = null;

    
    isNodeAlmostOutsideOfTheCameraView(node: Node ): boolean {
        
        const worldPos = node.getWorldPosition();
        
        // real screen width
        const screenPos = this.camera.worldToScreen(worldPos);
        //this.camera.camera.frustum
        const visibleSize = view.getVisibleSize(); // 900
        
        // Check if point is within viewport
        console.log("> screenPos.x : ",screenPos.x, "visibleSize.width : ", visibleSize.width);
        console.log("screen.width : ", screen.width, "screen.availWidth : ",  screen.availWidth);
        let delta = 0;
        
        const isInView =
        screenPos.x >= 0 && screenPos.x <= visibleSize.width &&
        screenPos.y >= 0 && screenPos.y <= visibleSize.height &&
        screenPos.z >= this.camera.near && screenPos.z <= this.camera.far;

        return isInView;   
    }

    get isPlayerOnTheGround(): boolean {
        return this.node.position.y == this._gameGroundLevel;
    }

    onEnterEventListener(e: ITriggerEvent) {
        if (e.otherCollider.node.name !== EventSrc.player) return;

        let src = e.selfCollider.node.name;        
        console.log("collider event :", src,e.type );
        
        switch (true) {
            case src.startsWith(EventSrc.Telega):
                if(this.isPlayerOnTheGround ) {
                    this.setState(playerState.hitByTelega, e);
                } else {
                    this.setState(playerState.onMovingPlatform, e);    
                }
                break;
            case src.startsWith(EventSrc.Plot):
            case src.startsWith(EventSrc.Bridge):
            case src.startsWith(EventSrc.Ramp):
                this.setState(playerState.onMovingPlatform, e);
                break;
            case src.startsWith(EventSrc.Box):
                this.setState(playerState.onStaticPlatform, e);
                break;
            case src.startsWith(EventSrc.river):
                this.setState(playerState.inWater, e);
                break;
            case src.startsWith(EventSrc.CheckPoint):
                this.setState(playerState.onCheckPoint, e);
                break;
            case src.startsWith(EventSrc.SK_Knight):
                this.setState(playerState.hitByKnight, e);
                break;
            case src.startsWith(EventSrc.SmallWall):
            case src.startsWith(EventSrc.SM_CastleWall):
            case src.startsWith(EventSrc.boundaries):
                this.setState(playerState.hitByWall, e);
                break;
        }
    }

    onExitEventListener(e: ITriggerEvent) {
        if (e.otherCollider.node.name !== EventSrc.player) return;

        let src = e.selfCollider.node.name;
        console.log("on trigger :", src,e.type );
        
        switch (true) {
            case src.startsWith(EventSrc.Plot):
            case src.startsWith(EventSrc.Telega):
            case src.startsWith(EventSrc.Bridge):
            case src.startsWith(EventSrc.Box):
            case src.startsWith(EventSrc.Ramp):
                this.setState(playerState.notOnThePlatform_and_inTheGame, e);
                break;
        }
    }

    resetState(){
        this._state = playerState.start;
    }
    setState(s: playerState, e: ITriggerEvent|null = null) {
        if(s == this._state )  return;
        if(this._state > playerState.TerminalStatesSeparator )  return;
        
        console.log("state changed : ",playerState[this._state], " => ", playerState[s]);

        this.handleRotationToTheRight(s);

        switch (s) {
            case playerState.notOnThePlatform_and_inTheGame:
                if(this._state == playerState.onMovingPlatform) {
                    // transition from onMovingPlatform to notOnThePlatform_and_inTheGame possible 
                    //only through intermediate state playerState.jumpInProgress   
                    return;
                }
                break;
            case playerState.jumpInProgress:
                SoundManager.get().play(s);
                break;
            case playerState.onMovingPlatform:
                if(e == null) console.error("onMovingPlatform event is null");
                this.onOnTheMovingPlatform(e.selfCollider.node);
                this.interruptJump();
                break;
            case playerState.onStaticPlatform:
                this.interruptJump();
                break;
            case playerState.onCheckPoint:
                this.onCheckPoint();// - !
                SoundManager.get().play(s);
                break;
            
            // dead
            case playerState.inWater:
                this.onInWater();// - !
                SoundManager.get().play(s);
                eventBus.emit(gameEvents.playerIsDead);
                this.scheduleOnce(() => eventBus.emit(gameCommands.restartLevel), 2);
                break;
            case playerState.hitByKnight:
            case playerState.hitByTelega:
                this.onHit();// - !
                SoundManager.get().play(s);
                eventBus.emit(gameEvents.playerIsDead);
                eventBus.emit(gameCommands.shakeCamera);
                this.scheduleOnce(() => eventBus.emit(gameCommands.restartLevel), 2);
                break;
            case playerState.hitByWall:
            case playerState.hitByScreenBorder:
                this.interruptJump();
                this.onHit();// - !
                SoundManager.get().play(s);
                eventBus.emit(gameCommands.shakeCamera);
                eventBus.emit(gameEvents.playerIsDead);
                this.scheduleOnce(() => eventBus.emit(gameCommands.restartLevel), 2);
                break;
        }

        this._state = s;

    }

    private handleRotationToTheRight(s: playerState) {
        const rotation_a = "player_rotation";
        const a = this.node.getComponents(Animation)
            .find(comp => comp.defaultClip.name === rotation_a) as Animation;

        if (s < playerState.TerminalStatesSeparator &&
            s != playerState.jumpInProgress) {
            a.stop();
            a.play(rotation_a);
        } else {
            a.stop();
            const currentRot = this.node.eulerAngles;
            this.node.setRotationFromEuler(new Vec3(currentRot.x, 0, currentRot.z));
        }
    }

    start () {        
        this._gameGroundLevel = this.node.position.y;

        //todo: change to touch
        //input.on(Input.EventType.MOUSE_UP, this.onJump, this);
        input.on(Input.EventType.TOUCH_START, this.onJump, this);


        this.scheduleOnce(() => {
            //make sure spawned has completed(without delay it's possible to miss events from not spawned nodes)
            this.subToColliderEvents();
            this.setState(playerState.notOnThePlatform_and_inTheGame);
        }, 0.1);

        eventBus.on(gameCommands.restartLevel, this.onRestartLevel, this);
        eventBus.on(gameCommands.restartGame, this.onRestartGame, this);
    }
    onRestartGame() {
        this.node.active = false;
        this._gameStep = 0;
        
        find('MainTerrain/CheckPoint')
            .active = true;    
        
        this.RestartLevel();
        setTimeout(() => {
            this.node.active = true;  
        }, 2 * 1000); 
    }
    onRestartLevel() {
        this.node.active = false;
        this.RestartLevel();
        this.node.active = true;
    }

    RestartLevel() {
        let y =  this._gameGroundLevel;

         if ( this._gameStep >= Player.checkPointStep)
         {
            this._gameStep = Player.checkPointStep;
            this.node.position.set(Player.checkPointX, y, this.getMiddleOfTheSquareByStep(Player.checkPointStep));
         }
         else
         {
            this._gameStep = 0;
            this.node.position.set(Player.initialX, y, this.getMiddleOfTheSquareByStep(0));
         }
        
        //play jump animation to stand player on the legs after the laying on the ground
        let skelAnim = this.getComponent(SkeletalAnimation);
            skelAnim.play("Jump"); 
        this.showGreenRing();
        this.resetState();
        this.setState(playerState.notOnThePlatform_and_inTheGame);
    }

    private subToColliderEvents() {
        const colliders = director.getScene().getComponentsInChildren(BoxCollider);
        colliders.filter(collider => collider.isTrigger).forEach(collider => {
            console.log("subscribed to collider :", collider.node.name);

            collider.on(EventType.Enter, this.onEnterEventListener, this);
            collider.on(EventType.Exit, this.onExitEventListener, this);
        });
    }

    getPlayerAltitudeAboveGroundLevel() {
        return this.node.position.y - this._gameGroundLevel;
    }

    getMiddleOfTheSquareByStep(gameStep: number): number {
        return (this._grid[gameStep] + this._grid[gameStep + 1]) / 2;
    }

    

    onJump(e: /*EventMouse*/ EventTouch) {
        if(this._state >= playerState.TerminalStatesSeparator ) return;
        if(this. _state == playerState.jumpInProgress) return;

        this. setState(playerState.jumpInProgress);
        
        let skelAnim = this.getComponent(SkeletalAnimation);
        skelAnim.play("Jump"); 
        
        let default_jump_altitude = 1.2;
        //fix jump after the jump interuption (when player is on the moving platform onTheMovingPlatform)
        let dist_up = default_jump_altitude; 
        let dist_down = default_jump_altitude +  this.getPlayerAltitudeAboveGroundLevel();

        let stepShiftByZ = 1.7;
        //nodes on Z axis is not perfect alligned with greed (see grid_coordinates.png), so fix positioning to fix colliding 
        if(this._gameStep <= this._grid.length - 2) {
            let nextStep_Z = this.getMiddleOfTheSquareByStep(this._gameStep + 1);
            stepShiftByZ = Math.abs(nextStep_Z -  this.node.position.z);
        }

        this._jumpTweenUp = tween(this.node)
            .by(0.25, { position: new Vec3(0, dist_up, -stepShiftByZ / 2) }) // up
            .call(()=> {
                this._jumpTweenDown = 
                tween(this.node)
                .by(0.25, { position : new Vec3(0, -dist_down, -stepShiftByZ / 2) }) // down
                .call(() => {
                    //console.log('y jump finished');
                    this. setState(playerState.notOnThePlatform_and_inTheGame);
                 })
                .start();
            })
            .start();
        
        this._gameStep++;
    }


    isBoxColliderInsideCameraFrustum(playerNode: Node, camera: Camera): boolean {
        // Get the BoxCollider component from the "Player" node
        const boxCollider = playerNode.getComponent(BoxCollider);

        if (boxCollider) {
            // Get the axis-aligned bounding box (AABB) in world coordinates
            const worldAABB = boxCollider.worldBounds;


            if (worldAABB) {
                const AABB = geometry.AABB;
                const mutableAABB = new AABB();
                mutableAABB.copy(worldAABB);
                // Create the frustum from the camera
                const frustum = camera.camera.frustum;

                // Check if the AABB intersects the frustum
                return geometry.intersect.aabbFrustum(mutableAABB, frustum)!==0;

            } else {
                console.error('Failed to get world AABB from BoxCollider.');
            }
        } else {
            console.error('BoxCollider component not found on Player node.');
        }

        return false; // Default to not visible
    }

    private test() {

        const frustum = 
        find("Main Camera").getComponent(Camera).camera.frustum;
        console.log("> frustum ", frustum, frustum.planes[0], frustum.planes[1], frustum.planes[2], frustum.planes[3]);
        console.log("> frustum ", frustum, frustum.vertices[0], frustum.vertices[1], frustum.vertices[2], frustum.vertices[3]);
        //Main Camera
        //console.log("> p ", this.isNodeInFrustum(find("test/Cylinder"), camera));

        console.log("> c ", this.isNodeAlmostOutsideOfTheCameraView(find("test/Cylinder")));    // 393
        console.log("> c1 ", this.isNodeAlmostOutsideOfTheCameraView(find("test/Cylinder-L"))); // -12
        console.log("> c2 ", this.isNodeAlmostOutsideOfTheCameraView(find("test/Cylinder-R"))); // 801

        let r = this.isBoxColliderInsideCameraFrustum(find("test/Cylinder-L"), find("Main Camera").getComponent(Camera));
        console.log("> r ", r);
        r = this.isBoxColliderInsideCameraFrustum(find("test/Cylinder"), find("Main Camera").getComponent(Camera));
        console.log("> r ", r);
        r = this.isBoxColliderInsideCameraFrustum(find("test/Cylinder-R"), find("Main Camera").getComponent(Camera));
        console.log("> r ", r);
    }

    private interruptJump() {
        this._jumpTweenUp.stop();
        this._jumpTweenDown.stop();
    }

    onInWater() {
        const deathNode = find('player/WaterSplash');
        const particles = deathNode.getComponent(ParticleSystem);
        particles.play();
        
        this.hideGreenRing();

        tween(this.node)
            .by(0.7, { position: new Vec3(0, -4, 0) })
            .call(() => {
                //console.log('under the water!');
            })
            .start();
    }

    onHit() {
        find('player/DeathContact')
        .getComponent(ParticleSystem)
        .play();

         this.getComponent(SkeletalAnimation)
        .play("Dead"); 
        this.hideGreenRing(); 
    }

    private hideGreenRing() {
        this.scheduleOnce(() => {
            find('player/Torus')
                .active = false;
        }, 0.5);
    }
    private showGreenRing() {
            find('player/Torus')
                .active = true;
    }


    onCheckPoint() {
        find('MainTerrain/CheckPoint/CheckPointAnimation').
        getComponent(ParticleSystem)
        .play();

        eventBus.emit(gameCommands.shakeCamera);
        this.scheduleOnce(() => {
            find('MainTerrain/CheckPoint')
            .active = false;    
        }, 0.5); 


    }

    onOnTheMovingPlatform(platform: Node){
        this._movingPlatformNode = platform;
    }

    update (t: number) {
        //console.log(this.node.position);
        if(this._state > playerState.TerminalStatesSeparator) return;
        if(this.node.active == false) return;

        if(this._state == playerState.onMovingPlatform) 
        {
            let current_platform_x = this._movingPlatformNode.position.x;
            let deltaX = current_platform_x - this._movingPlatformX_onPreviousFrame;
            if(this._movingPlatformX_onPreviousFrame==0 || Math.abs(deltaX) > 1) {
                this._movingPlatformX_onPreviousFrame = current_platform_x;
                console.log('Update returned');
                return;
            }
            //console.log("deltaX", deltaX, "current_platform_x", current_platform_x, "this._movingPlatformX_onPreviousFrame", this._movingPlatformX_onPreviousFrame);
            this.node.setWorldPosition(this.node.position.x + deltaX,  this.node.position.y, this.node.position.z);
            this._movingPlatformX_onPreviousFrame = current_platform_x;
        }

        if (this._gameStep != 0  &&!this.isBoxColliderInsideCameraFrustum(this.node, find("Main Camera").getComponent(Camera))) {
            console.log('Node is not visible');
            this.setState(playerState.hitByScreenBorder);
        }
    }

}