import { EventTarget } from 'cc';

class DebugEventTarget extends EventTarget {    
    emit(eventType: any, ...args: any[]) {
        console.log(`eventBus event: ${eventType}`, ...args);
        return super.emit(eventType, ...args); // Call the original emit method
    }
}
// Create and export a singleton instance of EventTarget
const eventBus = new DebugEventTarget();
export default eventBus;
