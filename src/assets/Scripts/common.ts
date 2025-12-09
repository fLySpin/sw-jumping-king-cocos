import { _decorator, Animation, Node,
    director, 
    instantiate } from 'cc';

export enum MovementDirection {
    Left,
    Right
}
    
export class Common {
    static playAnimationByName(n: Node, tfactor: number, animationName: string) {
        const a = n.children[0].getComponents(Animation)
            .find(comp => comp.defaultClip.name === animationName) as Animation;

        a.play();
        let s = a.getState(a.defaultClip.name);
        s.setTime(s.duration * tfactor);
        
        s.sample();
    }

    static cloneNode(srcNode: Node): Node {
        const newNode = instantiate(srcNode);  // Correct method to clone a node
        if (srcNode.parent) {
            srcNode.parent.addChild(newNode);  // Add to the same parent
        }
        return newNode;
    }

    static playAnimation(name: string, tfactor: number) {
        let n = director.getScene().getChildByPath(name);
        let  a = n?.getComponent(Animation);
        a.play();
        
        let s = a.getState(a.defaultClip.name);
        s.setTime(s.duration * tfactor);
        s.sample();
        
    }
}
