
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Course, Topic } from '../../types';
import { PlayIcon, PauseIcon, VocabularyIcon, FormulaIcon, ChatBubbleLeftRightIcon, KeyIcon, SpeakerWaveIcon } from '../icons';
import { decode, decodePcmData } from '../../utils/audio';
import { useAppContext } from '../../context';
import * as geminiService from '../../services/geminiService';
import Spinner from '../Spinner';

let audioContext: AudioContext | null = null;
const getAudioContext = (): AudioContext => {
    if (!audioContext || audioContext.state === 'closed') {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        audioContext = new AudioContext({ sampleRate: 24000 });
    }
    return audioContext;
};

interface InteractiveWhiteboardProps {
    topic: Topic;
    title: string;
}

const InteractiveWhiteboard: React.FC<InteractiveWhiteboardProps> = ({ topic, title }) => {
    const [segments, setSegments] = useState<(string | { keyword: string })[]>([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [currentWordIndex, setCurrentWordIndex] = useState(-1);
    const [activeView, setActiveView] = useState<'vocab' | 'dialogue' | 'formula' | 'concepts' | null>(null);
    const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
    const [popover, setPopover] = useState<{ content: React.ReactNode; top: number; left: number } | null>(null);
    const [pronunciationState, setPronunciationState] = useState<{ [word: string]: { isLoading: boolean; audioBase64: string | null } }>({});

    const { state, t } = useAppContext();
    const { settings } = state;

    const course = useMemo(() =>
        state.courses.find(c => c.topics.some(t => t.id === topic.id))
    , [state.courses, topic.id]);

    const audioBufferRef = useRef<AudioBuffer | null>(null);
    const sourceRef = useRef<AudioBufferSourceNode | null>(null);
    const pronunciationSourceRef = useRef<AudioBufferSourceNode | null>(null);
    const wordTimersRef = useRef<number[]>([]);
    const popoverTimeoutRef = useRef<number | null>(null);

    const allKeywords = useMemo(() => {
        const keywords = new Set<string>();
        topic.dynamicContent?.vocabulary?.forEach(v => keywords.add(v.word));
        topic.dynamicContent?.formulas?.forEach(f => keywords.add(f.formula));
        topic.dynamicContent?.keyConcepts?.forEach(c => keywords.add(c.concept));
        return Array.from(keywords).sort((a, b) => b.length - a.length); // Sort by length to match longer phrases first
    }, [topic.dynamicContent]);

    const keywordDataMap = useMemo(() => {
        const map = new Map<string, { type: 'vocab' | 'formula' | 'concept', data: any }>();
        topic.dynamicContent?.vocabulary?.forEach(v => map.set(v.word, { type: 'vocab', data: v }));
        topic.dynamicContent?.formulas?.forEach(f => map.set(f.formula, { type: 'formula', data: f }));
        topic.dynamicContent?.keyConcepts?.forEach(c => map.set(c.concept, { type: 'concept', data: c }));
        return map;
    }, [topic.dynamicContent]);

    const cleanup = useCallback(() => {
        setIsPlaying(false);
        setCurrentWordIndex(-1);
        wordTimersRef.current.forEach(clearTimeout);
        wordTimersRef.current = [];
        if (sourceRef.current) {
            sourceRef.current.onended = null;
            try { sourceRef.current.stop(); } catch(e) {/* ignore */}
            sourceRef.current.disconnect();
            sourceRef.current = null;
        }
    }, []);
    
    useEffect(() => {
        cleanup();
        setIsReady(false);
        
        let remainingText = topic.textContent || '';
        const newSegments: (string | { keyword: string })[] = [];
        
        if (allKeywords.length > 0) {
            const regex = new RegExp(`(${allKeywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
            const parts = remainingText.split(regex);
            
            parts.forEach(part => {
                if (allKeywords.includes(part)) {
                    newSegments.push({ keyword: part });
                } else if(part) {
                    newSegments.push(part);
                }
            });

        } else {
            newSegments.push(remainingText);
        }
        setSegments(newSegments);
        
        if (!topic.audioBase64) return;

        let isCancelled = false;
        const setupAudio = async () => {
            try {
                const context = getAudioContext();
                const decodedBytes = decode(topic.audioBase64!);
                const buffer = await decodePcmData(decodedBytes, context);
                if (!isCancelled) {
                    audioBufferRef.current = buffer;
                    setIsReady(true);
                }
            } catch (error) {
                console.error("Failed to decode audio data for whiteboard:", error);
            }
        };

        setupAudio();

        return () => {
            isCancelled = true;
            cleanup();
        };
    }, [topic, allKeywords, cleanup]);

    const play = () => {
        const context = getAudioContext();
        if (!isReady || !audioBufferRef.current) return;
        if (context.state === 'suspended') context.resume();

        cleanup();

        const source = context.createBufferSource();
        source.buffer = audioBufferRef.current;
        source.connect(context.destination);
        source.start(0);
        sourceRef.current = source;
        setIsPlaying(true);
        
        const timers: number[] = [];
        let totalDelay = 0;
        const allWords = segments.flatMap(s => typeof s === 'string' ? s.split(/(\s+)/) : s.keyword.split(/(\s+)/));
        const wordCount = allWords.filter(w => w.trim()).length;
        const averageTimePerWord = wordCount > 0 ? (audioBufferRef.current.duration * 1000) / wordCount : 400;

        let wordIdx = 0;
        segments.forEach(segment => {
            const wordsInSegment = (typeof segment === 'string' ? segment : segment.keyword).split(/(\s+)/).filter(Boolean);
            wordsInSegment.forEach(() => {
                 const timer = setTimeout(() => {
                    setCurrentWordIndex(wordIdx);
                }, totalDelay);
                timers.push(timer);
                totalDelay += averageTimePerWord;
                wordIdx++;
            });
        });
        
        wordTimersRef.current = timers;
        
        source.onended = () => {
            cleanup();
        };
    };
    
    const Popover: React.FC<{ content: React.ReactNode, top: number, left: number }> = ({ content, top, left }) => (
        <div 
            className="absolute z-20 w-64 p-3 text-sm text-left text-white transition-opacity duration-300 bg-[#4a321f] border-2 border-[#6b4a2f] rounded-lg shadow-xl animate-pop-in"
            style={{ top: `${top}px`, left: `${left}px`, transform: 'translateX(-50%)' }}
            onMouseEnter={() => { if(popoverTimeoutRef.current) clearTimeout(popoverTimeoutRef.current);}}
            onMouseLeave={() => setPopover(null)}
        >
            {content}
        </div>
    );
    
    const handleKeywordClick = (e: React.MouseEvent<HTMLButtonElement>, keyword: string) => {
        if(popoverTimeoutRef.current) clearTimeout(popoverTimeoutRef.current);
        
        const data = keywordDataMap.get(keyword);
        if (!data) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const containerRect = e.currentTarget.closest('.blackboard')?.getBoundingClientRect();
        if (!containerRect) return;

        const top = rect.bottom - containerRect.top + 10;
        const left = rect.left - containerRect.left + rect.width / 2;

        setPopover({
            top,
            left,
            content: (
                <div>
                    <h4 className="font-bold text-yellow-300">{data.data.word || data.data.formula || data.data.concept}</h4>
                    <p className="mt-1">{data.data.definition || data.data.explanation}</p>
                </div>
            )
        });
    };
    
    const handleMouseLeave = () => {
         popoverTimeoutRef.current = setTimeout(() => {
            setPopover(null);
        }, 300);
    };

    const handlePlayPronunciation = async (word: string) => {
        if (pronunciationSourceRef.current) {
            try { pronunciationSourceRef.current.stop(); } catch(e) {/* ignore */}
        }

        const playAudio = async (base64: string) => {
            try {
                const context = getAudioContext();
                if (context.state === 'suspended') {
                    await context.resume();
                }
                const decoded = decode(base64);
                const buffer = await decodePcmData(decoded, context);
                const source = context.createBufferSource();
                source.buffer = buffer;
                source.connect(context.destination);
                source.start(0);
                pronunciationSourceRef.current = source;
            } catch (err) {
                console.error("Failed to play pronunciation", err);
            }
        };

        const existing = pronunciationState[word];
        if (existing && existing.audioBase64) {
            playAudio(existing.audioBase64);
            return;
        }

        if (!course) {
            console.error("Course for topic not found, cannot generate pronunciation.");
            return;
        }

        setPronunciationState(prev => ({ ...prev, [word]: { isLoading: true, audioBase64: null } }));
        try {
            const audioBase64 = await geminiService.generatePronunciationAudio(word, course.ageGroup);
            setPronunciationState(prev => ({ ...prev, [word]: { isLoading: false, audioBase64 } }));
            playAudio(audioBase64);
        } catch (err) {
            console.error("Failed to generate pronunciation", err);
            setPronunciationState(prev => ({ ...prev, [word]: { isLoading: false, audioBase64: null } }));
        }
    };


    const renderDynamicContentModal = () => {
        if (!activeView) return null;
        
        let content;
        let titleText = '';

        if (activeView === 'vocab' && topic.dynamicContent?.vocabulary) {
            titleText = t('vocabulary');
            content = (
                <ul className="space-y-4">
                    {topic.dynamicContent.vocabulary.map((item, index) => {
                        const state = pronunciationState[item.word];
                        return (
                            <li key={index} className={`p-2 rounded-md transition-all ${selectedKeyword === item.word ? 'bg-black/20 ring-2 ring-yellow-300' : ''}`}>
                                <div className="flex items-center gap-2">
                                    <p className="font-bold text-lg text-yellow-300">{item.word}</p>
                                    <button onClick={() => handlePlayPronunciation(item.word)} disabled={state?.isLoading} className="text-white/70 hover:text-white transition focus:outline-none">
                                        {state?.isLoading ? <Spinner size="sm" /> : <SpeakerWaveIcon className="h-5 w-5" />}
                                    </button>
                                </div>
                                <p className="text-base mt-1">{item.definition}</p>
                            </li>
                        )
                    })}
                </ul>
            );
        }
        // ... other cases for dialogue, formula, concepts
        
        return (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-10 flex items-center justify-center p-4" onClick={() => setActiveView(null)}>
                <div className="bg-[#2d2d2d] border-4 border-[#6b4a2f] rounded-lg p-6 w-full max-w-md max-h-[80%] overflow-y-auto animate-pop-in" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-2xl font-bold text-yellow-300">{titleText}</h3>
                        <button onClick={() => setActiveView(null)} className="text-white/70 hover:text-white text-2xl">&times;</button>
                    </div>
                    {content}
                </div>
            </div>
        );
    };
    
    let wordCounter = 0;

    return (
        <div className="blackboard p-6 rounded-lg shadow-inner">
            {settings.isDynamicWhiteboardEnabled && renderDynamicContentModal()}
            {popover && <Popover {...popover} />}
            <h2 className="text-3xl md:text-4xl text-yellow-300 font-bold text-center mb-6">{title}</h2>
            <div className="text-lg md:text-xl leading-relaxed whitespace-pre-wrap mb-6 min-h-[200px]">
                {segments.map((segment, segIndex) => {
                    if (typeof segment === 'object') {
                        return (
                             <button
                                key={`seg-${segIndex}`}
                                onClick={(e) => handleKeywordClick(e, segment.keyword)}
                                onMouseLeave={handleMouseLeave}
                                onMouseEnter={(e) => handleKeywordClick(e, segment.keyword)}
                                className={`font-bold text-yellow-300 underline decoration-dotted hover:text-yellow-200 transition-colors focus:outline-none rounded-sm focus:ring-1 focus:ring-yellow-300`}
                            >
                                {(segment.keyword.split(/(\s+)/).filter(Boolean)).map((word, wordIndex) => {
                                    const globalWordIndex = wordCounter++;
                                    let className = "chalk-text ";
                                    if (isPlaying) {
                                        className += globalWordIndex <= currentWordIndex ? "past" : "future";
                                        if (currentWordIndex >= globalWordIndex && currentWordIndex < globalWordIndex + 1) {
                                            className += " current";
                                        }
                                    } else {
                                        className += "past";
                                    }
                                    return <span key={wordIndex} className={className}>{word}</span>;
                                })}
                            </button>
                        );
                    }
                    // Plain text segment
                    return (
                        <span key={`seg-${segIndex}`}>
                            {segment.split(/(\s+)/).filter(Boolean).map((word, wordIndex) => {
                                const globalWordIndex = wordCounter++;
                                let className = "chalk-text ";
                                if (isPlaying) {
                                    className += globalWordIndex <= currentWordIndex ? "past" : "future";
                                    if (currentWordIndex === globalWordIndex) className += " current";
                                } else {
                                    className += "past";
                                }
                                return <span key={wordIndex} className={className}>{word}</span>
                            })}
                        </span>
                    )
                })}
            </div>
            
            <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-auto bg-[#6b4a2f] rounded-t-lg px-4 py-1 flex items-center justify-center gap-4">
                <button
                    onClick={() => { isPlaying ? cleanup() : play(); }}
                    disabled={!isReady}
                    className="p-2 flex items-center justify-center gap-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition focus:outline-none focus:ring-2 focus:ring-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isPlaying ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="h-5 w-5" />}
                </button>
                {topic.dynamicContent?.vocabulary?.length && <button onClick={() => setActiveView('vocab')} title={t('vocabulary')} className="text-white/70 hover:text-white transition"><VocabularyIcon className="h-5 w-5" /></button>}
                {topic.dynamicContent?.keyConcepts?.length && <button onClick={() => setActiveView('concepts')} title={t('keyConcepts')} className="text-white/70 hover:text-white transition"><KeyIcon className="h-5 w-5" /></button>}
                {topic.dynamicContent?.dialogues?.length && <button onClick={() => setActiveView('dialogue')} title={t('dialogue')} className="text-white/70 hover:text-white transition"><ChatBubbleLeftRightIcon className="h-5 w-5" /></button>}
                {topic.dynamicContent?.formulas?.length && <button onClick={() => setActiveView('formula')} title={t('formulas')} className="text-white/70 hover:text-white transition"><FormulaIcon className="h-5 w-5" /></button>}
            </div>
        </div>
    );
};

export default InteractiveWhiteboard;
