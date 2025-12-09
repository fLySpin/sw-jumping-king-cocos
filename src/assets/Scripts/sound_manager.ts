import { _decorator, AudioClip, AudioSource, Component, find, Node,director,
Sprite,  resources, SpriteFrame } from 'cc';
import {playerState} from './player';
const { ccclass, property } = _decorator;



@ccclass('SoundManager')
export class SoundManager extends Component {

    @property(AudioClip)
    music: AudioClip;

    @property(AudioClip)
    jump: AudioClip;

    @property(AudioClip)
    inWater: AudioClip;

    @property(AudioClip)
    hit: AudioClip;

    @property(AudioClip)
    checkPoint: AudioClip;

    src_music: AudioSource = new AudioSource();
    src_jump: AudioSource = new AudioSource();
    src_inWater: AudioSource = new AudioSource();
    src_hit: AudioSource = new AudioSource();
    src_checkPoint: AudioSource = new AudioSource();

    private _on: Node;
    private _off: Node;

    start() {
        
        this.src_music.clip = this.music;
        this.src_music.loop = true;
        this.src_music.volume = 0.4;
        
        this.src_music.play();

        this.src_jump.clip = this.jump;
        this.src_inWater.clip = this.inWater;
        this.src_hit.clip = this.hit;
        this.src_checkPoint.clip = this.checkPoint;

        this.onSetupOnOffButton();
    }
    onSetupOnOffButton() {
        this._on = find('UI/T_Volume_on');
        this._off = find('UI/T_Volume_off');
        this._off.active = false;
        this._on.active = true;
        
        this._on.on(Node.EventType.TOUCH_START, ()=>{
            this.muteAllSounds();
            this._off.active = true;
            this._on.active = false;
        }, this);
        
        this._off.on(Node.EventType.TOUCH_START, ()=>{
            this.unmuteAllSounds();
            this._off.active = false;
            this._on.active = true;

        }, this);
    }

    play(s:playerState) {
        if(!this._on.active) return;

        switch (s) {
            case playerState.jumpInProgress:
                this.src_jump.play();
                break;
            case playerState.onCheckPoint:
                this.src_checkPoint.play();
                break;
            case playerState.inWater:
                this.src_inWater.play();
                break;
            case playerState.hitByKnight:
            case playerState.hitByTelega:
            case playerState.hitByWall:
            case playerState.hitByScreenBorder:
                this.src_hit.play();
                break;
        }
    }

    muteAllSounds() {
        this.src_music.pause();
        
    }
    
    unmuteAllSounds() {
        this.src_music.play();
    }

    static get(): SoundManager {
        return find('SoundManager').getComponent(SoundManager);
    }
}


