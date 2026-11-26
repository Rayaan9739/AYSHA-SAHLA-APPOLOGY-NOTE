import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  Mic,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PeachBlossom } from './FloatingBotanicals';

interface VoiceMessagePlayerProps {
  heading: string;
  title: string;
  subtitle: string;
  audioDataUrl: string | null;
  audioFileName: string | null;
  onAudioChange: (dataUrl: string | null, fileName: string | null) => void;
  onNextSurprise: () => void;
}

const BAR_COUNT = 34;
const BASE_BARS = [
  24, 38, 52, 34, 68, 82, 46, 62, 90, 56, 42, 74, 88, 64, 40, 78, 92, 68, 48,
  84, 60, 44, 72, 86, 54, 38, 66, 78, 50, 36, 58, 42, 30, 22,
];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function VoiceMessagePlayer({
  heading,
  title,
  subtitle,
  audioDataUrl,
  audioFileName,
  onAudioChange,
  onNextSurprise,
}: VoiceMessagePlayerProps) {
  const prefersReduced = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [waveformBars, setWaveformBars] = useState<number[]>(BASE_BARS);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);

  // Web Audio preview chime (when no custom voice recording is uploaded yet)
  const synthCtxRef = useRef<AudioContext | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const synthStartRef = useRef<number>(0);
  const synthOffsetRef = useRef<number>(0);
  const PREVIEW_DURATION = 12;

  // Web Audio analyser for uploaded audio
  const analyserCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceConnectedRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);

  const stopSynthPreview = (resetTime = false) => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (synthCtxRef.current) {
      try {
        void synthCtxRef.current.close();
      } catch {
        // Ignore close errors
      }
      synthCtxRef.current = null;
    }
    if (resetTime) {
      synthOffsetRef.current = 0;
      setCurrentTime(0);
    }
  };

  // Cleanup on unmount or when audio source changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(audioDataUrl ? 0 : PREVIEW_DURATION);
    stopSynthPreview(true);
    sourceConnectedRef.current = false;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setWaveformBars(BASE_BARS);
  }, [audioDataUrl]);

  useEffect(() => {
    return () => {
      stopSynthPreview(true);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (recordingTimerRef.current !== null) window.clearInterval(recordingTimerRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Animate waveform while playing
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setWaveformBars(BASE_BARS);
      return;
    }

    let frame = 0;
    const dataArray = analyserRef.current
      ? new Uint8Array(analyserRef.current.frequencyBinCount)
      : null;

    const tick = () => {
      frame += 1;
      if (analyserRef.current && dataArray && audioDataUrl) {
        analyserRef.current.getByteFrequencyData(dataArray);
        const step = Math.max(1, Math.floor(dataArray.length / BAR_COUNT));
        const nextBars = Array.from({ length: BAR_COUNT }, (_, idx) => {
          const val = dataArray[Math.min(idx * step, dataArray.length - 1)] || 0;
          const normalized = Math.max(16, Math.min(96, Math.round((val / 255) * 90 + 14)));
          return normalized;
        });
        setWaveformBars(nextBars);
      } else {
        // Smooth organic motion when playing preview chime or if analyser isn't attached
        const nextBars = BASE_BARS.map((base, idx) => {
          const wave = Math.sin(frame * 0.12 + idx * 0.55) * 22;
          return Math.max(18, Math.min(96, Math.round(base * 0.72 + 20 + wave)));
        });
        setWaveformBars(nextBars);
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, audioDataUrl]);

  const startSynthPreview = (fromTime: number) => {
    stopSynthPreview(false);
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    synthCtxRef.current = ctx;
    synthStartRef.current = performance.now();
    synthOffsetRef.current = fromTime;

    // Gentle pastel music-box notes (C major 9 / F major 7)
    const notes = [523.25, 659.25, 783.99, 587.33, 698.46, 659.25, 523.25, 392.0];
    let step = Math.floor(fromTime / 1.5) % notes.length;

    const playNote = (freq: number) => {
      if (!synthCtxRef.current || isMuted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.4);
    };

    playNote(notes[step]);
    let lastBeat = Math.floor(fromTime / 1.5);

    synthTimerRef.current = window.setInterval(() => {
      const elapsed = synthOffsetRef.current + (performance.now() - synthStartRef.current) / 1000;
      if (elapsed >= PREVIEW_DURATION) {
        stopSynthPreview(true);
        setIsPlaying(false);
        return;
      }
      setCurrentTime(elapsed);
      const currentBeat = Math.floor(elapsed / 1.5);
      if (currentBeat > lastBeat) {
        lastBeat = currentBeat;
        step = (step + 1) % notes.length;
        playNote(notes[step]);
      }
    }, 100);
  };

  const handleTogglePlay = async () => {
    setStatusMessage(null);

    if (!audioDataUrl) {
      if (isPlaying) {
        synthOffsetRef.current = currentTime;
        stopSynthPreview(false);
        setIsPlaying(false);
      } else {
        setDuration(PREVIEW_DURATION);
        setIsPlaying(true);
        startSynthPreview(currentTime >= PREVIEW_DURATION ? 0 : currentTime);
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      // Attach AnalyserNode once safely
      if (!sourceConnectedRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = analyserCtxRef.current || new AudioCtx();
          analyserCtxRef.current = ctx;
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }
          const source = ctx.createMediaElementSource(audio);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          source.connect(analyser);
          analyser.connect(ctx.destination);
          analyserRef.current = analyser;
          sourceConnectedRef.current = true;
        }
      } else if (analyserCtxRef.current?.state === 'suspended') {
        await analyserCtxRef.current.resume();
      }
    } catch {
      // Ignore Web Audio attachment errors; native <audio> still plays fine
    }

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setStatusMessage('Unable to start playback. Please try uploading an MP3 or WAV file.');
    }
  };

  const handleSeek = (nextTime: number) => {
    const safeDuration = duration || (audioDataUrl ? 0 : PREVIEW_DURATION);
    const clamped = Math.max(0, Math.min(nextTime, safeDuration));
    setCurrentTime(clamped);

    if (audioDataUrl && audioRef.current) {
      audioRef.current.currentTime = clamped;
    } else if (isPlaying) {
      startSynthPreview(clamped);
    } else {
      synthOffsetRef.current = clamped;
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    setStatusMessage(null);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAudioChange(reader.result, file.name);
        setStatusMessage(`Loaded "${file.name}"`);
      }
    };
    reader.onerror = () => {
      const blobUrl = URL.createObjectURL(file);
      onAudioChange(blobUrl, file.name);
      setStatusMessage(`Loaded "${file.name}"`);
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async () => {
    setStatusMessage(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatusMessage('Microphone recording is not supported in this browser. Try uploading an audio file instead.');
      return;
    }

    try {
      if (isPlaying) {
        await handleTogglePlay();
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recordedChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            onAudioChange(reader.result, `Voice note (${stamp})`);
            setStatusMessage('Voice recording saved and ready to play!');
          }
        };
        reader.readAsDataURL(blob);

        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setStatusMessage('Microphone permission was declined. You can still upload any voice recording file!');
    }
  };

  const stopRecording = () => {
    if (recordingTimerRef.current !== null) {
      window.clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const activeDuration = audioDataUrl ? duration : PREVIEW_DURATION;
  const progressRatio = activeDuration > 0 ? Math.min(1, currentTime / activeDuration) : 0;

  return (
    <section
      id="voice"
      className="relative z-10 mx-auto flex min-h-full max-w-4xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-7 text-center sm:mb-8"
      >
        <p className="mb-2 text-xs font-medium tracking-[0.18em] uppercase text-[#8A70B0]">
          Voice Note · Listen Anytime
        </p>
        <h2 className="font-serif-display text-3xl font-semibold tracking-tight text-[#2D243B] sm:text-4xl text-balance">
          {heading}
        </h2>
      </motion.div>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E5DAF0] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(91,64,132,0.16)] sm:p-8"
      >
        {/* Subtle decorative corner blossom */}
        <div className="pointer-events-none absolute -top-3 -right-3 opacity-65">
          <PeachBlossom className="h-14 w-14" />
        </div>

        {audioDataUrl && (
          <audio
            ref={audioRef}
            src={audioDataUrl}
            preload="metadata"
            onLoadedMetadata={(e) => {
              const target = e.currentTarget;
              if (Number.isFinite(target.duration)) {
                setDuration(target.duration);
              }
            }}
            onTimeUpdate={(e) => {
              setCurrentTime(e.currentTarget.currentTime);
            }}
            onEnded={() => {
              setIsPlaying(false);
              setCurrentTime(0);
            }}
          />
        )}

        {/* Track Title & Mode Caption */}
        <div className="flex flex-col gap-1 pr-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-serif-display text-2xl font-semibold text-[#2D243B]">
              {title}
            </h3>
            <p className="text-xs text-[#6B5F80]">
              {audioDataUrl
                ? `${audioFileName || 'Personal voice recording'} · Ready to play`
                : `${subtitle} · Gentle preview chime active`}
            </p>
          </div>
          <span className="mt-1 text-xs font-medium text-[#7D5FA8] tabular-nums sm:mt-0">
            {formatTime(currentTime)} / {formatTime(activeDuration)}
          </span>
        </div>

        {/* Interactive Waveform Display */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Audio waveform seek bar"
          aria-valuemin={0}
          aria-valuemax={Math.round(activeDuration)}
          aria-valuenow={Math.round(currentTime)}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            handleSeek(ratio * activeDuration);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') handleSeek(currentTime + 5);
            if (e.key === 'ArrowLeft') handleSeek(currentTime - 5);
          }}
          className="mt-6 flex h-24 cursor-pointer items-center justify-between gap-1 rounded-2xl border border-[#F0E8F7] bg-[#FAF6FD] px-3 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] sm:px-5"
        >
          {waveformBars.map((height, idx) => {
            const barPosition = (idx + 1) / waveformBars.length;
            const isPast = barPosition <= progressRatio;
            return (
              <div
                key={idx}
                style={{ height: `${height}%` }}
                className={`w-full max-w-[8px] rounded-full transition-[height,background-color] duration-150 ${
                  isPast
                    ? 'bg-gradient-to-t from-[#7D5FA8] to-[#D67A59]'
                    : isPlaying
                      ? 'bg-[#CBB7E8]'
                      : 'bg-[#DFD2F0]'
                }`}
              />
            );
          })}
        </div>

        {/* Scrubbable Progress Bar */}
        <div className="mt-4">
          <input
            type="range"
            min={0}
            max={activeDuration || 1}
            step={0.1}
            value={currentTime}
            aria-label="Audio playback progress"
            onChange={(e) => handleSeek(parseFloat(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#EDE4F6] accent-[#7D5FA8]"
          />
        </div>

        {/* Playback Controls */}
        <div className="mt-5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E7DCF3] bg-[#FCF9F4] text-[#625674] transition-colors hover:bg-[#F3ECF9] hover:text-[#2D243B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleSeek(currentTime - 5)}
              aria-label="Rewind 5 seconds"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E7DCF3] bg-[#FCF9F4] text-[#4E3A70] transition-colors hover:bg-[#F3ECF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause voice message' : 'Play voice message'}
              className="inline-flex min-h-[52px] min-w-[52px] items-center justify-center rounded-full bg-[#7D5FA8] text-white shadow-[0_10px_24px_-6px_rgba(91,64,132,0.45)] transition-all duration-150 hover:bg-[#6D4F98] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] focus-visible:ring-offset-2"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSeek(currentTime + 5)}
              aria-label="Forward 5 seconds"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E7DCF3] bg-[#FCF9F4] text-[#4E3A70] transition-colors hover:bg-[#F3ECF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="min-w-[44px] text-right text-xs font-medium text-[#7B6E90]">
            {audioDataUrl ? 'Voice' : 'Chime'}
          </div>
        </div>

        {/* Upload or Record Your Own Voice Message */}
        <div className="mt-6 border-t border-[#EFE7F5] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#6B5F80]">
              Add your own voice recording:
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="sr-only"
                onChange={(e) => {
                  handleFileUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DDD1EB] bg-[#FCF9F4] px-3.5 py-2 text-xs font-medium text-[#4A386A] transition-colors hover:border-[#B9A1DC] hover:bg-[#F4EEFC] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
              >
                <Upload className="h-3.5 w-3.5 text-[#7D5FA8]" aria-hidden="true" />
                <span>Upload Audio</span>
              </button>

              {isRecording ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#C75D41] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B24E34] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C75D41]"
                >
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span className="tabular-nums">Stop ({formatTime(recordingSeconds)})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#F2CFC1] bg-[#FDF1EC] px-3.5 py-2 text-xs font-medium text-[#9B472B] transition-colors hover:bg-[#FBE6DD] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D67A59]"
                >
                  <Mic className="h-3.5 w-3.5 text-[#D67A59]" aria-hidden="true" />
                  <span>Record Voice</span>
                </button>
              )}

              {audioDataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    onAudioChange(null, null);
                    setStatusMessage('Custom audio removed.');
                  }}
                  aria-label="Remove custom voice recording"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#EAE0ED] bg-white text-[#756889] transition-colors hover:bg-[#FDF1EC] hover:text-[#A84227] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {statusMessage && (
            <p className="mt-3 text-xs font-medium text-[#5B4084]" role="status">
              {statusMessage}
            </p>
          )}
        </div>
      </motion.div>

      {/* Auto-scroll Final Surprise Button */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.18 }}
        className="mt-8 flex justify-center"
      >
        <button
          type="button"
          onClick={onNextSurprise}
          className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#7D5FA8] px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(91,64,132,0.5)] transition-all duration-150 hover:bg-[#6D4F98] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D5FA8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F4] sm:text-base"
        >
          <span>Open final surprise ✨</span>
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </button>
      </motion.div>
    </section>
  );
}
