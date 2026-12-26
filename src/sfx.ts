export function playSound(name: string, volume = 100){
    const snd = new Audio(name + ".mp3")
    snd.volume = volume / 100
    snd.play()
}

export function playMusicLoop(){
    const music = new Audio("music.mp3")
    music.loop = true
    music.play()
    music.currentTime = 110
}