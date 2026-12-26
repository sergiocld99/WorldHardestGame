import Position from "../position.js";
import RadianEnemy from "./radianEnemy.js";

export default class NuclearEnemy extends RadianEnemy {
    expansionRatio = 0.95 + Math.random() * 0.1
    maxRadius = Math.random() * 40 + 290
    expanding = true

    constructor(centre: Position, initialDegrees = 0){
        super(0,0,centre)
        this.degrees = initialDegrees
        this.speed = 3
        this.color = Math.random() < 0.5 ? "orange" : "red"
    }

    moveAuto(): void {
        if (this.expanding){
            //if (this.radius < this.maxRadius) {
                this.radius += this.expansionRatio * 5
                this.expansionRatio * 0.5
            //} else this.expanding = false
        } else {
            if (this.radius > 40) {
                this.radius -= this.expansionRatio
            } else this.expanding = true
        }
        
        super.moveAuto()
    }
}