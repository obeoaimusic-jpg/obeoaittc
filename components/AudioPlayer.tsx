
import React, { useState, useEffect, useRef } from 'react';
import { PlayIcon, PauseIcon } from './icons';
import { decode, decodePcmData } from '../utils/audio';

// --- Centralized AudioContext Management ---
let audioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext => {
    if (!audioContext || audioContext.state === 'closed') {
        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioContext) {
                audioContext = new AudioContext({ sampleRate: 24000 });
            } else {
                throw new Error("Web Audio API is not supported in this browser.");
            }
        } catch (e) {
            console.error("Failed to create AudioContext:", e);
            return { createBufferSource: () => null } as unknown as AudioContext;
        }
    }
    return audioContext;
};

const AudioPlayer: React.FC<{ audioBase64: string }> = ({ audioBase64 }) => {
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const playStartTimeRef = useRef(0);
  const pausedTimeRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [progress, setProgress] = useState(0);

  const updateProgress = () => {
    const context = getAudioContext();
    const buffer = audioBufferRef.current;
    if (!isPlaying || !buffer) return;

    const elapsedTime = pausedTimeRef.current + (context.currentTime - playStartTimeRef.current);
    const newProgress = (elapsedTime / buffer.duration) * 100;
    setProgress(Math.min(newProgress, 100));

    animationFrameIdRef.current = requestAnimationFrame(updateProgress);
  };

  useEffect(() => {
    let isCancelled = false;
    
    // Cleanup previous audio source and animation frame
    if (sourceRef.current) {
        sourceRef.current.onended = null;
        sourceRef.current.stop();
        sourceRef.current.disconnect();
        sourceRef.current = null;
    }
    if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
        animationFrameIdRef.current = null;
    }

    // Reset state for new audio
    setIsPlaying(false);
    setIsReady(false);
    setProgress(0);
    pausedTimeRef.current = 0;
    playStartTimeRef.current = 0;

    if (!audioBase64) return;

    const setupAudio = async () => {
        try {
            const context = getAudioContext();
            if (!context.createBuffer) {
                throw new Error("AudioContext not available.");
            }
            const decodedBytes = decode(audioBase64);
            const audioBuffer = await decodePcmData(decodedBytes, context);
            
            if (!isCancelled) {
                audioBufferRef.current = audioBuffer;
                setIsReady(true);
            }
        } catch (error) {
            console.error("Failed to decode audio data:", error);
            if (!isCancelled) {
                setIsReady(false);
            }
        }
    };
    
    setupAudio();

    return () => {
        isCancelled = true;
        if (sourceRef.current) {
            sourceRef.current.onended = null;
            sourceRef.current.stop();
            sourceRef.current.disconnect();
        }
        if (animationFrameIdRef.current) {
            cancelAnimationFrame(animationFrameIdRef.current);
        }
    };
  }, [audioBase64]);

  const togglePlayPause = () => {
    const context = getAudioContext();
    if (!isReady || !context || !audioBufferRef.current) return;

    if (isPlaying) {
      // PAUSE
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
        animationFrameIdRef.current = null;
      }
      pausedTimeRef.current += context.currentTime - playStartTimeRef.current;
      if (sourceRef.current) {
        sourceRef.current.onended = null; // Prevent onended from firing on manual stop
        sourceRef.current.stop();
        sourceRef.current = null;
      }
      setIsPlaying(false);
    } else {
      // PLAY
      if (context.state === 'suspended') {
        context.resume();
      }
      
      const source = context.createBufferSource();
      source.buffer = audioBufferRef.current;
      source.connect(context.destination);
      
      source.onended = () => {
        setIsPlaying(false);
        setProgress(0);
        pausedTimeRef.current = 0;
        if (animationFrameIdRef.current) {
            cancelAnimationFrame(animationFrameIdRef.current);
            animationFrameIdRef.current = null;
        }
        sourceRef.current = null;
      };
      
      playStartTimeRef.current = context.currentTime;
      source.start(0, pausedTimeRef.current % audioBufferRef.current.duration);
      
      sourceRef.current = source;
      setIsPlaying(true);
      animationFrameIdRef.current = requestAnimationFrame(updateProgress);
    }
  };

  return (
    <div className="flex items-center w-full gap-3">
      <button
        onClick={togglePlayPause}
        disabled={!isReady}
        className="p-2 flex-shrink-0 rounded-full bg-indigo-600 text-white hover:bg-indigo-500 transition focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:bg-indigo-400/50 disabled:cursor-not-allowed"
        aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
      >
        {isPlaying ? (
          <PauseIcon className="h-5 w-5" />
        ) : (
          <PlayIcon className="h-5 w-5" />
        )}
      </button>
      <div className="w-full bg-gray-600/50 rounded-full h-1.5">
          <div 
            className="bg-indigo-400 h-1.5 rounded-full transition-all duration-100 ease-linear" 
            style={{ width: `${progress}%` }}
          ></div>
      </div>
    </div>
  );
};

export default AudioPlayer;
