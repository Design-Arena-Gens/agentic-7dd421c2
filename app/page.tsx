'use client'

import { useState, useRef, useEffect } from 'react'
import styles from './page.module.css'

type VoiceEffect = {
  id: string
  name: string
  icon: string
  description: string
}

const voiceEffects: VoiceEffect[] = [
  { id: 'normal', name: 'Normal', icon: '🎤', description: 'Original voice' },
  { id: 'robot', name: 'Robot', icon: '🤖', description: 'Robotic voice effect' },
  { id: 'chipmunk', name: 'Chipmunk', icon: '🐿️', description: 'High-pitched voice' },
  { id: 'deep', name: 'Deep', icon: '🎸', description: 'Deep bass voice' },
  { id: 'echo', name: 'Echo', icon: '🔊', description: 'Echoing effect' },
  { id: 'alien', name: 'Alien', icon: '👽', description: 'Extraterrestrial voice' },
  { id: 'radio', name: 'Radio', icon: '📻', description: 'AM radio effect' },
  { id: 'telephone', name: 'Telephone', icon: '☎️', description: 'Phone line effect' },
  { id: 'underwater', name: 'Underwater', icon: '🌊', description: 'Submerged sound' },
  { id: 'monster', name: 'Monster', icon: '👹', description: 'Scary monster voice' },
  { id: 'whisper', name: 'Whisper', icon: '🤫', description: 'Soft whisper' },
  { id: 'reverse', name: 'Reverse', icon: '⏪', description: 'Backwards audio' },
]

export default function Home() {
  const [isRecording, setIsRecording] = useState(false)
  const [selectedEffect, setSelectedEffect] = useState('normal')
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null)
  const [hasPermission, setHasPermission] = useState(false)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  useEffect(() => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    setAudioContext(ctx)
    return () => {
      ctx.close()
    }
  }, [])

  const requestMicrophoneAccess = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      setHasPermission(true)
      stream.getTracks().forEach(track => track.stop())
    } catch (err) {
      alert('Microphone access denied. Please grant permission to use the voice changer.')
    }
  }

  const startRecording = async () => {
    if (!audioContext) return

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        setRecordedBlob(audioBlob)
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (err) {
      alert('Error accessing microphone')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const applyVoiceEffect = async () => {
    if (!recordedBlob || !audioContext) return

    setIsProcessing(true)

    try {
      const arrayBuffer = await recordedBlob.arrayBuffer()
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)

      const offlineContext = new OfflineAudioContext(
        audioBuffer.numberOfChannels,
        audioBuffer.length,
        audioBuffer.sampleRate
      )

      const source = offlineContext.createBufferSource()
      source.buffer = audioBuffer

      let output: AudioNode = source

      switch (selectedEffect) {
        case 'robot':
          const robotGain = offlineContext.createGain()
          const robotFilter = offlineContext.createBiquadFilter()
          robotFilter.type = 'bandpass'
          robotFilter.frequency.value = 1000
          robotFilter.Q.value = 0.5
          const robotWaveShaper = offlineContext.createWaveShaper()
          robotWaveShaper.curve = makeDistortionCurve(20)
          source.connect(robotFilter)
          robotFilter.connect(robotWaveShaper)
          robotWaveShaper.connect(robotGain)
          output = robotGain
          break

        case 'chipmunk':
          source.playbackRate.value = 1.5
          break

        case 'deep':
          source.playbackRate.value = 0.7
          break

        case 'echo':
          const echoDelay = offlineContext.createDelay(1.0)
          echoDelay.delayTime.value = 0.3
          const echoGain = offlineContext.createGain()
          echoGain.gain.value = 0.5
          const echoFeedback = offlineContext.createGain()
          echoFeedback.gain.value = 0.4

          source.connect(echoDelay)
          echoDelay.connect(echoGain)
          echoDelay.connect(echoFeedback)
          echoFeedback.connect(echoDelay)

          const echoMerger = offlineContext.createGain()
          source.connect(echoMerger)
          echoGain.connect(echoMerger)
          output = echoMerger
          break

        case 'alien':
          source.playbackRate.value = 1.3
          const alienFilter = offlineContext.createBiquadFilter()
          alienFilter.type = 'highpass'
          alienFilter.frequency.value = 800
          const alienOscillator = offlineContext.createOscillator()
          alienOscillator.frequency.value = 6
          const alienGain = offlineContext.createGain()
          alienGain.gain.value = 50
          alienOscillator.connect(alienGain)
          alienGain.connect(alienFilter.frequency)
          alienOscillator.start()
          source.connect(alienFilter)
          output = alienFilter
          break

        case 'radio':
          const radioFilter = offlineContext.createBiquadFilter()
          radioFilter.type = 'bandpass'
          radioFilter.frequency.value = 1200
          radioFilter.Q.value = 1.5
          const radioGain = offlineContext.createGain()
          radioGain.gain.value = 0.7
          source.connect(radioFilter)
          radioFilter.connect(radioGain)
          output = radioGain
          break

        case 'telephone':
          const telFilter = offlineContext.createBiquadFilter()
          telFilter.type = 'bandpass'
          telFilter.frequency.value = 2000
          telFilter.Q.value = 0.5
          const telGain = offlineContext.createGain()
          telGain.gain.value = 0.6
          source.connect(telFilter)
          telFilter.connect(telGain)
          output = telGain
          break

        case 'underwater':
          const uwFilter = offlineContext.createBiquadFilter()
          uwFilter.type = 'lowpass'
          uwFilter.frequency.value = 500
          uwFilter.Q.value = 2
          source.playbackRate.value = 0.85
          source.connect(uwFilter)
          output = uwFilter
          break

        case 'monster':
          source.playbackRate.value = 0.6
          const monsterFilter = offlineContext.createBiquadFilter()
          monsterFilter.type = 'lowpass'
          monsterFilter.frequency.value = 600
          const monsterDistortion = offlineContext.createWaveShaper()
          monsterDistortion.curve = makeDistortionCurve(50)
          source.connect(monsterFilter)
          monsterFilter.connect(monsterDistortion)
          output = monsterDistortion
          break

        case 'whisper':
          const whisperGain = offlineContext.createGain()
          whisperGain.gain.value = 0.3
          const whisperFilter = offlineContext.createBiquadFilter()
          whisperFilter.type = 'highpass'
          whisperFilter.frequency.value = 300
          source.connect(whisperFilter)
          whisperFilter.connect(whisperGain)
          output = whisperGain
          break

        case 'reverse':
          const reversedBuffer = offlineContext.createBuffer(
            audioBuffer.numberOfChannels,
            audioBuffer.length,
            audioBuffer.sampleRate
          )
          for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
            const inputData = audioBuffer.getChannelData(channel)
            const outputData = reversedBuffer.getChannelData(channel)
            for (let i = 0; i < audioBuffer.length; i++) {
              outputData[i] = inputData[audioBuffer.length - 1 - i]
            }
          }
          source.buffer = reversedBuffer
          break

        default:
          break
      }

      output.connect(offlineContext.destination)
      source.start()

      const renderedBuffer = await offlineContext.startRendering()
      const wavBlob = audioBufferToWav(renderedBuffer)
      const url = URL.createObjectURL(wavBlob)

      const a = document.createElement('a')
      a.href = url
      a.download = `voice-${selectedEffect}-${Date.now()}.wav`
      a.click()
      URL.revokeObjectURL(url)

      playAudioBuffer(renderedBuffer)
    } catch (err) {
      console.error('Error applying effect:', err)
      alert('Error processing audio')
    }

    setIsProcessing(false)
  }

  const playAudioBuffer = (buffer: AudioBuffer) => {
    if (!audioContext) return
    const source = audioContext.createBufferSource()
    source.buffer = buffer
    source.connect(audioContext.destination)
    source.start()
  }

  const makeDistortionCurve = (amount: number) => {
    const samples = 44100
    const curve = new Float32Array(samples)
    const deg = Math.PI / 180
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x))
    }
    return curve
  }

  const audioBufferToWav = (buffer: AudioBuffer) => {
    const length = buffer.length * buffer.numberOfChannels * 2 + 44
    const arrayBuffer = new ArrayBuffer(length)
    const view = new DataView(arrayBuffer)
    const channels: Float32Array[] = []
    let offset = 0
    let pos = 0

    const setUint16 = (data: number) => {
      view.setUint16(pos, data, true)
      pos += 2
    }

    const setUint32 = (data: number) => {
      view.setUint32(pos, data, true)
      pos += 4
    }

    setUint32(0x46464952)
    setUint32(length - 8)
    setUint32(0x45564157)
    setUint32(0x20746d66)
    setUint32(16)
    setUint16(1)
    setUint16(buffer.numberOfChannels)
    setUint32(buffer.sampleRate)
    setUint32(buffer.sampleRate * 2 * buffer.numberOfChannels)
    setUint16(buffer.numberOfChannels * 2)
    setUint16(16)
    setUint32(0x61746164)
    setUint32(length - pos - 4)

    for (let i = 0; i < buffer.numberOfChannels; i++) {
      channels.push(buffer.getChannelData(i))
    }

    while (pos < length) {
      for (let i = 0; i < buffer.numberOfChannels; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]))
        sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff
        view.setInt16(pos, sample, true)
        pos += 2
      }
      offset++
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' })
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>
          🎙️ Ultra Pro Voice Changer
        </h1>
        <p className={styles.subtitle}>
          Professional voice effects in real-time
        </p>

        {!hasPermission && (
          <div className={styles.permissionBox}>
            <p>Microphone access required</p>
            <button
              className={styles.permissionButton}
              onClick={requestMicrophoneAccess}
            >
              Grant Microphone Access
            </button>
          </div>
        )}

        {hasPermission && (
          <>
            <div className={styles.effectsGrid}>
              {voiceEffects.map((effect) => (
                <button
                  key={effect.id}
                  className={`${styles.effectCard} ${
                    selectedEffect === effect.id ? styles.selected : ''
                  }`}
                  onClick={() => setSelectedEffect(effect.id)}
                  disabled={isRecording}
                >
                  <div className={styles.effectIcon}>{effect.icon}</div>
                  <div className={styles.effectName}>{effect.name}</div>
                  <div className={styles.effectDescription}>{effect.description}</div>
                </button>
              ))}
            </div>

            <div className={styles.controls}>
              {!isRecording ? (
                <button
                  className={`${styles.recordButton} ${styles.start}`}
                  onClick={startRecording}
                  disabled={isProcessing}
                >
                  <span className={styles.recordIcon}>⏺</span>
                  Start Recording
                </button>
              ) : (
                <button
                  className={`${styles.recordButton} ${styles.stop}`}
                  onClick={stopRecording}
                >
                  <span className={styles.recordIcon}>⏹</span>
                  Stop Recording
                </button>
              )}

              {recordedBlob && !isRecording && (
                <button
                  className={styles.applyButton}
                  onClick={applyVoiceEffect}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <span className={styles.spinner}></span>
                      Processing...
                    </>
                  ) : (
                    <>
                      ✨ Apply {voiceEffects.find(e => e.id === selectedEffect)?.name} Effect
                    </>
                  )}
                </button>
              )}
            </div>

            {isRecording && (
              <div className={styles.recordingIndicator}>
                <span className={styles.recordingDot}></span>
                Recording in progress...
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
