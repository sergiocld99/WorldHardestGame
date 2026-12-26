import Board from "./board.js"
import Enemy from "./entity/enemy.js"
import Food from "./entity/food.js"
import NuclearEnemy from "./entity/nuclearEnemy.js"
import Player from "./entity/player.js"
import RadianEnemy from "./entity/radianEnemy.js"
import Position from "./position.js"

export default class Match {
    deaths: number
    level: number
    levelCount: number
    food: Food[]
    levelEnemies: Enemy[] = []
    showNuke = false
    nukeSize = 28
    nukeDistance = 70

    constructor(deaths = 0, level = 1){
        this.deaths = deaths
        this.level = level
        this.levelCount = 30
        this.food = []
    }

    buildEnemies(board: Board) {
        let enemies: Enemy[] = []
        let centre: Position

        // start position
        switch(this.level){
            case 1:
                enemies.push(new Enemy(180, 60))
                enemies.push(new Enemy(180, 140))
                enemies.push(new Enemy(board.w-180, 100))
                enemies.push(new Enemy(board.w-180, 180))
                break
            case 2:
                for (let x=0; x<6; x++) enemies.push(new Enemy(140+x*80,20))
                for (let x=0; x<6; x++) enemies.push(new Enemy(180+x*80,board.h-20))
                break
            case 3:
                for (let x=0; x<3; x++) enemies.push(new Enemy(60+x*48,60))
                for (let y=0; y<3; y++) enemies.push(new Enemy(180,100+y*48))
                for (let x=0; x<3; x++) enemies.push(new Enemy(140-x*48,220))
                for (let y=0; y<2; y++) enemies.push(new Enemy(20,180-y*48))
                break
            case 4:
                centre = [board.w/2, board.h/2]
                for (let i=-5; i<=5; i++) enemies.push(new RadianEnemy(0, i*28, centre))
                for (let i=-5; i<=5; i++) enemies.push(new RadianEnemy(i*28, 0, centre))
                break
            case 5:
                this.showNuke = true
                // centre = [board.w/2 + 20, board.h/2]
                // delta = 75
                // for (let i=-4; i<=-1; i++) enemies.push(new RadianEnemy(i*delta,0,centre))
                // for (let i=-4; i<=-1; i++) enemies.push(new RadianEnemy(0,i*delta,centre))
                // for (let i=1; i<=4; i++) enemies.push(new RadianEnemy(0, i*delta, centre))
                // for (let i=1; i<=4; i++) enemies.push(new RadianEnemy(i*delta,0,centre))
                break

        }

        // movement type
        switch(this.level){
            case 1:
                enemies.forEach(e => {
                    e.addTarget([board.w-e.x, e.y])
                    e.addTarget([e.x, e.y])
                })
                break
            case 2:
                enemies.forEach(e => {
                    e.addTarget([e.x, board.h-e.y])
                    e.addTarget([e.x, e.y])
                })
                break
            case 3:
                enemies.forEach((e,i) => {
                    e.addTarget([100, 60])
                    e.addTarget([160, 60])
                    e.addTarget([180, 100])
                    e.addTarget([180, 140])
                    e.addTarget([180, 200])
                    e.addTarget([140, 220])
                    e.addTarget([100, 220])
                    e.addTarget([40, 220])
                    e.addTarget([20, 180])
                    e.addTarget([20, 140])
                    e.addTarget([20, 80])
                    e.addTarget([60, 60])
                    e.currentMov = i
                })
                break
        }

        this.levelEnemies = enemies
    }

    buildFood(board: Board) {
        this.food = []

        switch(this.level){
            case 2:
                this.food.push(new Food(board.w/2,board.h/2))
                break
            case 3:
                this.food.push(new Food(20,20))
                break
            case 4:
                this.food.push(new Food(board.w/2,160))
                this.food.push(new Food(board.w-160,board.h/2))
                this.food.push(new Food(board.w/2,board.h-160))
                break
            case 5:
                this.food.push(new Food(board.w/2,board.h/2, 10))
                break
        }
    }

    getPlayerStartPos(board: Board): Position {
        const [col,row] = board.getSpawnCentre(0)
        return [col*board.cellSize, row*board.cellSize]
    }

    getUntakenFood(): Food[]{
        return this.food.filter(f => !f.taken)
    }

    nextLevel(){
        if (this.level < this.levelCount){
            this.level++
        }
    }

    die(){
        if (this.showNuke) {
            this.deaths = Math.min(1944, this.deaths + Math.ceil(this.levelEnemies.length / 400))
            if (this.deaths === 1944){
                this.levelEnemies.forEach(e => e.color = "grey")
                let txt = "a"
                // crash!
                setTimeout(() => {
                    while (1) this.explode(20_000)
                    //while(1) txt = txt += "aaaabbbb aaaabbbb aaaabbbb aaaabbbb ccccbbbb ccccbbbb ccccbbbb ccccbbbb "; 
                    //while (1) location.reload()
                }, 400)
            }
        } else {
            this.deaths++
            this.food.forEach(f => f.taken = false)
        }
        
    }

    explode(q = 20){
        for (let i=0; i<q; i++) this.levelEnemies.push(new NuclearEnemy([this.food[0].x, this.food[0].y], (360/20) * this.levelEnemies.length))
    }

    drawNuke(ctx: CanvasRenderingContext2D, img: HTMLImageElement, player: Player, canvas: HTMLCanvasElement){
        const center = this.food[0]
        
        if (this.levelEnemies.length) {
            this.drawUnstableNuke(ctx, img, center)
            return
        }

        if (center.y - player.y > this.nukeDistance) return

        if (this.showNuke && this.food[0].taken){
            this.die()
            const ogHeight = canvas.height
            let max = 0.3

            this.explode()

            setInterval(() => {
                if (Math.random() < max) {
                    max += 0.002
                    this.explode()
                }
            }, 20)
            
        }

        ctx.drawImage(img, center.x - this.nukeSize/2, center.y - this.nukeSize/2, this.nukeSize, this.nukeSize)
    }

    drawUnstableNuke(ctx: CanvasRenderingContext2D, img: HTMLImageElement, center: Food){
        const x0 = center.x + this.nukeSize * (Math.random()*0.2-0.6)
        const y0 = center.y + this.nukeSize * (Math.random()*0.2-0.6)
        ctx.drawImage(img, x0, y0, this.nukeSize, this.nukeSize)
    }
}