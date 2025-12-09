import { _decorator, Component, Node,sys } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('download')
export class download extends Component {
    start() {

        this.node.on(Node.EventType.TOUCH_START, ()=> {
                    let url = "";
                    if (sys.platform === sys.Platform.ANDROID) {
                        console.log("Running on Android");
                        url = "https://mraid.io?download=android";
                    } else if (sys.platform === sys.Platform.IOS) {
                        console.log("Running on iOS");
                        url = "https://mraid.io?download=ios";
                    } else {
                        console.log("Running on another platform");
                        url = "https://mraid.io?download=other";
                    }

                    window.location.href = url;
        }, this);

    }
}

