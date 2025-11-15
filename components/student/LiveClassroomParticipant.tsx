import React, { useState, useEffect, useRef } from 'react';
import { Course, LANGUAGE_CODES } from '../../types';
import { useAppContext } from '../../context';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { decode, createPcmBlob, decodePcmData } from '../../utils/audio';
import { MicrophoneIcon } from '../icons';
import Spinner from '../Spinner';

interface LiveClassroomParticipantProps {
    course: Course;
    onExit: () => void;
}

const LiveClassroomParticipant: React.FC<LiveClassroomParticipantProps> = ({ course, onExit }) => {
    const { t, language, state, currentUser, dispatch } = useAppContext();
    const [isHolding, setIsHolding] = useState(false);
    const [isConnecting, setIsConnecting] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const sessionRef = useRef<any>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

    useEffect(() => {
        let isCancelled = false;
        
        const setupLiveSession = async () => {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                
                const sessionPromise = ai.live.connect({
                    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                    callbacks: {
                        onopen: () => { if (!isCancelled) setIsConnecting(false); },
                        onmessage: async (message: LiveServerMessage) => {
                            if (message.serverContent?.inputTranscription) {
                                const text = message.serverContent.inputTranscription.text;
                                if (text) {
                                    dispatch({ type: 'ADD_COMPLETE_TRANSCRIPT_MESSAGE', payload: { userId: currentUser.id, userName: currentUser.name, text, isAI: false, timestamp: Date.now() } });
                                }
                            }
                            if (message.serverContent?.outputTranscription) {
                                const text = message.serverContent.outputTranscription.text;
                                 if (text) {
                                    dispatch({ type: 'ADD_COMPLETE_TRANSCRIPT_MESSAGE', payload: { userId: 'ai', userName: 'AI Assistant', text, isAI: true, timestamp: Date.now() } });
                                }
                            }
                        },
                        onerror: (e: ErrorEvent) => { if (!isCancelled) setError("Connection error. Please try again."); console.error(e) },
                        onclose: (e: CloseEvent) => { if (!isCancelled) console.log("Session closed."); },
                    },
                    config: {
                        responseModalities: [],
                        inputAudioTranscription: {},
                        outputAudioTranscription: {},
                        systemInstruction: `You are an AI teaching assistant for a live classroom on the topic of "${course.title}". Answer student questions based on the course content. Your answers should be tailored for ${course.ageGroup}. Keep responses concise for a live setting. All responses must be in ${language}.`,
                    },
                });

                if (!isCancelled) {
                    sessionRef.current = await sessionPromise;
                }

            } catch (err) {
                console.error("Failed to start live session:", err);
                if (!isCancelled) {
                    setError("Could not connect to the live session.");
                }
            }
        };

        setupLiveSession();

        return () => {
            isCancelled = true;
            if (sessionRef.current) {
                sessionRef.current.close();
            }
        };
    }, [course, language, currentUser.id, currentUser.name, dispatch]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            audioContextRef.current = context;
            
            const source = context.createMediaStreamSource(stream);
            mediaStreamSourceRef.current = source;

            const processor = context.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = processor;
            
            processor.onaudioprocess = (audioProcessingEvent) => {
                const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                const pcmBlob = createPcmBlob(inputData);
                if (sessionRef.current) {
                    sessionRef.current.sendRealtimeInput({ media: pcmBlob });
                }
            };

            source.connect(processor);
            processor.connect(context.destination);

        } catch (err) {
            console.error("Microphone access denied:", err);
            setError(t('microphonePermissionDenied'));
        }
    };
    
    const stopRecording = () => {
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (mediaStreamSourceRef.current) {
            mediaStreamSourceRef.current.disconnect();
            mediaStreamSourceRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
        }
    };

    const handleMouseDown = () => {
        if (isConnecting || error) return;
        setIsHolding(true);
        startRecording();
    };

    const handleMouseUp = () => {
        setIsHolding(false);
        stopRecording();
    };

    return (
         <div className="flex flex-col h-full animate-fade-in p-4 md:p-6 space-y-4">
            <div className="flex-shrink-0 flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white">{t('liveClassroom')}: {course.title}</h2>
                    <p className="text-gray-400">{t('askAQuestion')}</p>
                </div>
                <button onClick={onExit} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-500 transition text-sm">{t('close')}</button>
            </div>

            <div className="flex-1 bg-gray-900/50 p-4 rounded-lg overflow-y-auto">
                <h3 className="text-lg font-semibold text-indigo-300 mb-4">{t('liveTranscript')}</h3>
                <div className="space-y-3">
                    {state.liveTranscript.map((msg, i) => (
                        <div key={i} className={`flex items-start gap-2 ${msg.isAI ? '' : 'justify-end'}`}>
                             <div className={`p-2 rounded-lg max-w-sm ${msg.isAI ? 'bg-gray-700' : 'bg-indigo-600'}`}>
                                <p className="text-xs font-bold text-white">{msg.userName}</p>
                                <p className="text-sm text-gray-200">{msg.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex-shrink-0 text-center">
                {error ? <p className="text-red-400">{error}</p> : isConnecting ? <div className="flex items-center justify-center space-x-2"><Spinner size="sm"/> <p>{t('connecting')}</p></div> :
                    <button
                        onMouseDown={handleMouseDown}
                        onMouseUp={handleMouseUp}
                        onTouchStart={handleMouseDown}
                        onTouchEnd={handleMouseUp}
                        className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none ${isHolding ? 'bg-red-500 scale-110' : 'bg-indigo-600'}`}
                    >
                        <MicrophoneIcon className="h-10 w-10 text-white" />
                    </button>
                }
                <p className="mt-4 text-gray-400">{t('holdToSpeak')}</p>
            </div>
        </div>
    );
};

export default LiveClassroomParticipant;