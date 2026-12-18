let audio: AudioContext | undefined

/** Browsers allow sound only after a click or key press, so call this from one. */
export function allowSound() {
  audio ??= new AudioContext()
  void audio.resume()
}

/** Three short bell notes, made here so that there is no file to download. */
export function ring() {
  if (!audio) return
  for (const delay of [0, 0.35, 0.7]) {
    const at = audio.currentTime + delay
    const note = new OscillatorNode(audio, { type: 'triangle', frequency: 880 })
    const volume = new GainNode(audio, { gain: 0 })
    volume.gain.setValueAtTime(0.5, at)
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.3)
    note.connect(volume).connect(audio.destination)
    note.start(at)
    note.stop(at + 0.3)
  }
}
