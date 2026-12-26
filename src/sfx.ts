export function playSound(name: string){
    const snd = new Audio(name + ".mp3")
    snd.play()
}

export function playMusicLoop(){
    const music = new Audio("music.mp3")
    music.loop = true

    // browsers block autoplay until the user interacts with the page,
    // so keep retrying on each interaction until the music starts
    const events = ["keydown", "pointerup"]
    const tryPlay = () => { music.play().catch(() => {}) }

    music.addEventListener("playing", () => {
        events.forEach(ev => document.removeEventListener(ev, tryPlay))
    }, { once: true })

    events.forEach(ev => document.addEventListener(ev, tryPlay))
    tryPlay()
}
