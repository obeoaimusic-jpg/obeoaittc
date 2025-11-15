
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Course, Topic, PracticalWorkIntensity } from '../../types';
import AiAssistant from './AiAssistant';
import Quiz from './Quiz';
import { SparklesIcon, CheckCircleIcon, BadgeIcon, BookOpenIcon, VideoIcon } from '../icons';
import { useAppContext } from '../../context';
import InteractiveWhiteboard from './InteractiveWhiteboard';
import Spinner from '../Spinner';
import * as geminiService from '../../services/geminiService';
import PracticalHomework from './PracticalHomework';

interface BadgeNotificationProps {
    badge: string;
    t: (key: string, options?: { [key: string]: string | number }) => string;
}

const BadgeNotification: React.FC<BadgeNotificationProps> = ({ badge, t }) => (
    <div className="fixed bottom-28 right-4 z-50 bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-4 rounded-lg shadow-2xl flex items-center space-x-3 animate-fade-in-up">
        <BadgeIcon className="h-8 w-8 text-yellow-300 animate-pulse" />
        <div>
            <h4 className="font-bold">{t('achievementUnlocked')}</h4>
            <p className="text-sm">{badge}</p>
        </div>
    </div>
);


interface LearningInterfaceProps {
  course: Course;
  onExit: () => void;
}

const LearningInterface: React.FC<LearningInterfaceProps> = ({ course, onExit }) => {
  const [selectedTopic, setSelectedTopic] = useState<Topic>(course.topics[0]);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isTakingQuiz, setIsTakingQuiz] = useState(false);
  const [isTopicsOpen, setIsTopicsOpen] = useState(false);
  const [newlyAwardedBadge, setNewlyAwardedBadge] = useState<string | null>(null);
  const { state, dispatch, t, currentUser } = useAppContext();
  const { settings } = state;
  
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [isGeneratingHomework, setIsGeneratingHomework] = useState(false);
  const [expandingTopicId, setExpandingTopicId] = useState<string | null>(null);
  
  const studentProgress = state.studentProgress[currentUser.id];
  const prevBadgesRef = useRef<Set<string>>(studentProgress.badges);

  const isScienceSubject = useMemo(() => {
      const scienceKeywords = ['biology', 'science', 'physics', 'chemistry', 'astronomy', 'photosynthesis'];
      return scienceKeywords.some(keyword => course.subject.toLowerCase().includes(keyword) || course.title.toLowerCase().includes(keyword));
  }, [course.subject, course.title]);
  
  // Effect to sync local selectedTopic state if the global course prop changes
  useEffect(() => {
    const updatedTopicInCourse = course.topics.find(t => t.id === selectedTopic.id);
    if (updatedTopicInCourse && updatedTopicInCourse.textContent !== selectedTopic.textContent) {
      setSelectedTopic(updatedTopicInCourse);
    }
  }, [course, selectedTopic]);

  useEffect(() => {
    // Reset video state when topic changes
    setGeneratedVideoUrl(null);
    setVideoError(null);
    setIsGeneratingVideo(false);
  }, [selectedTopic]);

  useEffect(() => {
    if (studentProgress.badges.size > prevBadgesRef.current.size) {
        const newBadge = [...studentProgress.badges].find(b => !prevBadgesRef.current.has(b));
        if (newBadge) {
            setNewlyAwardedBadge(newBadge);
            setTimeout(() => setNewlyAwardedBadge(null), 5000);
        }
    }
    prevBadgesRef.current = new Set(studentProgress.badges);
  }, [studentProgress.badges]);

  const courseProgress = studentProgress.courses[course.id];
  const isTopicCompleted = (topicId: string) => courseProgress?.completedTopics.has(topicId);

  const handleSelectTopic = (topic: Topic) => {
    setSelectedTopic(topic);
    setIsTakingQuiz(false);
    setIsTopicsOpen(false);
  };

  const handleMarkComplete = async () => {
    if (isTopicCompleted(selectedTopic.id)) return;
    dispatch({ 
        type: 'COMPLETE_TOPIC', 
        payload: { studentId: currentUser.id, courseId: course.id, topicId: selectedTopic.id } 
    });

    const homeworkIntensity = selectedTopic.practicalWorkIntensity;
    const homeworkExists = courseProgress?.practicalHomework?.[selectedTopic.id];

    if (homeworkIntensity !== PracticalWorkIntensity.None && !homeworkExists) {
      setIsGeneratingHomework(true);
      try {
        const assignment = await geminiService.generatePracticalHomework(selectedTopic, course, homeworkIntensity, state.systemSafetyInstruction);
        dispatch({ type: 'SET_HOMEWORK', payload: { studentId: currentUser.id, courseId: course.id, topicId: selectedTopic.id, assignment }});
      } catch (error) {
        console.error("Failed to generate homework:", error);
        // Optionally show an error to the user
      } finally {
        setIsGeneratingHomework(false);
      }
    }
  };

  const handleQuizComplete = (score: number) => {
      dispatch({
          type: 'SET_QUIZ_SCORE',
          payload: { studentId: currentUser.id, courseId: course.id, topicId: selectedTopic.id, score }
      });
      setIsTakingQuiz(false);
  };

  const handleAnimateClick = async () => {
    try {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
            await (window as any).aistudio.openSelectKey();
        }
    } catch (e) {
        console.error("API key selection failed", e);
        setVideoError("Could not verify API key. Please try again.");
        return;
    }

    setIsGeneratingVideo(true);
    setVideoError(null);

    try {
        const videoUri = await geminiService.generateVideoForTopic(selectedTopic, course);
        const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
        
        if (!response.ok) {
            if (response.status === 404 || response.status === 400) {
                setVideoError("Failed to download video. Your API key may be invalid. Please select a new key and try again.");
                await (window as any).aistudio.openSelectKey();
            }
            throw new Error(`Failed to download video: ${response.statusText}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        setGeneratedVideoUrl(url);
    } catch (error: any) {
        console.error("Video generation failed:", error);
        if (error.message && error.message.includes("Requested entity was not found")) {
            setVideoError("Video generation failed. Your API key may be invalid. Please select a new key and try again.");
            // Re-trigger the key selection dialog for the user.
            await (window as any).aistudio.openSelectKey();
        } else {
             setVideoError(t('videoExportError'));
        }
    } finally {
        setIsGeneratingVideo(false);
    }
  };
  
  const handleExpandTopic = async () => {
    setExpandingTopicId(selectedTopic.id);
    try {
      const { expandedText, characters: newCharacters, dynamicContent: newDynamicContent } = await geminiService.expandTopicContent(
        selectedTopic.title,
        selectedTopic.textContent,
        course.ageGroup,
        course.language,
        state.systemSafetyInstruction,
        course.difficulty
      );
      
      if (!expandedText || !expandedText.trim()) {
          throw new Error("AI returned empty content for expansion.");
      }

      const newTextContent = selectedTopic.textContent + "\n\n" + expandedText;
      
      const combinedCharacters = Array.from(new Set([...(selectedTopic.characters || []), ...(newCharacters || [])])).slice(0, 2);

      const oldDynamicContent = selectedTopic.dynamicContent || {};
      const mergedDynamicContent = {
          vocabulary: [
              ...(oldDynamicContent.vocabulary || []),
              ...(newDynamicContent?.vocabulary || [])
          ].filter((v, i, a) => a.findIndex(t => t.word === v.word) === i),
          dialogues: [
              ...(oldDynamicContent.dialogues || []),
              ...(newDynamicContent?.dialogues || [])
          ],
          formulas: [
              ...(oldDynamicContent.formulas || []),
              ...(newDynamicContent?.formulas || [])
          ].filter((f, i, a) => a.findIndex(t => t.formula === f.formula) === i),
          keyConcepts: [
              ...(oldDynamicContent.keyConcepts || []),
              ...(newDynamicContent?.keyConcepts || [])
          ].filter((c, i, a) => a.findIndex(t => t.concept === c.concept) === i),
      };

      const topicForAudio = { textContent: newTextContent, characters: combinedCharacters };
      await new Promise(resolve => setTimeout(resolve, 2000));
      const newAudioBase64 = await geminiService.generateAudio(topicForAudio, course.ageGroup);
      
      const updatedCourse = {
          ...course,
          topics: course.topics.map(t => 
            t.id === selectedTopic.id 
              ? { ...t, textContent: newTextContent, audioBase64: newAudioBase64, characters: combinedCharacters, dynamicContent: mergedDynamicContent } 
              : t
          )
      };

      dispatch({ type: 'UPDATE_COURSE', payload: updatedCourse });

    } catch (e) {
      console.error("Failed to expand topic", e);
      alert("Failed to expand the topic content. Please try again.");
    } finally {
      setExpandingTopicId(null);
    }
  };
  
  const completed = isTopicCompleted(selectedTopic.id);
  const homework = courseProgress?.practicalHomework?.[selectedTopic.id];

  return (
    <div className="h-full flex flex-col bg-transparent animate-fade-in">
        <header className="flex-shrink-0 bg-gray-950/50 backdrop-blur-sm p-4 flex items-center justify-between border-b border-gray-700/50 z-20">
            <button onClick={onExit} className="text-sm font-semibold text-gray-300 hover:text-white">&larr; {t('backToCourses')}</button>
            <h1 className="text-lg font-bold text-white truncate mx-2">{course.title}</h1>
            <button onClick={() => setIsTopicsOpen(true)} className="flex items-center space-x-2 text-sm font-semibold text-gray-300 hover:text-white">
                <BookOpenIcon className="h-5 w-5" />
                <span className="hidden sm:inline">{t('topics')}</span>
            </button>
        </header>

        {/* Main Content */}
        <div className="flex-grow overflow-y-auto p-4 md:p-6">
            {isTakingQuiz ? (
                <Quiz topic={selectedTopic} course={course} onQuizComplete={handleQuizComplete} />
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
                    {/* Left Column: Media */}
                    <div className="lg:sticky lg:top-6 self-start">
                        <div
                            className="relative w-full aspect-video overflow-hidden bg-gray-900 flex items-center justify-center"
                            style={{
                                border: '12px solid #6b4a2f',
                                borderRadius: '8px',
                                boxShadow: '0 10px 20px rgba(0,0,0,0.4), inset 0 0 15px rgba(0,0,0,0.5)',
                            }}
                        >
                            {generatedVideoUrl ? (
                                <video
                                    key={generatedVideoUrl}
                                    src={generatedVideoUrl}
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                selectedTopic.imageBase64 && (
                                    <img src={selectedTopic.imageBase64.startsWith('data:') ? selectedTopic.imageBase64 : `data:image/png;base64,${selectedTopic.imageBase64}`} alt={selectedTopic.title} className="w-full h-full object-cover" />
                                )
                            )}
                            
                            {isGeneratingVideo && (
                                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 z-10">
                                    <Spinner size="lg" />
                                    <p className="text-white mt-4 font-semibold">{t('exportingVideo')}</p>
                                    <p className="text-gray-300 text-sm mt-1">{t('exportingVideoMessage')}</p>
                                </div>
                            )}

                            {videoError && (
                                <div className="absolute inset-0 bg-red-900/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4 z-10">
                                    <p className="text-white font-semibold">{videoError}</p>
                                    <button onClick={() => setVideoError(null)} className="mt-2 text-xs bg-white/10 px-2 py-1 rounded">Dismiss</button>
                                </div>
                            )}
                            
                            {settings.isVideoExportEnabled && isScienceSubject && !generatedVideoUrl && !isGeneratingVideo && !videoError && selectedTopic.imageBase64 && (
                                <button
                                    onClick={handleAnimateClick}
                                    className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity z-20 group"
                                >
                                    <div className="bg-indigo-600/80 backdrop-blur-md rounded-full p-4 flex items-center space-x-3 text-white font-semibold transition-transform group-hover:scale-105">
                                        <VideoIcon className="h-6 w-6" />
                                        <span>Animate Concept</span>
                                    </div>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Content */}
                    <div className="space-y-8">
                        {selectedTopic.audioBase64 ? (
                            <InteractiveWhiteboard topic={selectedTopic} title={selectedTopic.title} />
                        ) : (
                             <div className="blackboard p-6 rounded-lg shadow-inner">
                                <h2 className="text-3xl md:text-4xl text-yellow-300 font-bold text-center mb-6">{selectedTopic.title}</h2>
                                <p className="text-lg md:text-xl leading-relaxed whitespace-pre-wrap">{selectedTopic.textContent}</p>
                            </div>
                        )}

                        {selectedTopic.references && selectedTopic.references.length > 0 && (
                            <div className="glass-panel p-6 rounded-lg">
                                <h3 className="text-xl font-bold text-purple-300 mb-4">{t('references')}</h3>
                                <ul className="space-y-2 list-disc list-inside">
                                    {selectedTopic.references.map((ref, index) => (
                                        <li key={index} className="text-gray-300 text-sm">{ref}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {completed && selectedTopic.practicalWorkIntensity !== PracticalWorkIntensity.None && (
                          <div className="mt-8">
                            {isGeneratingHomework && (
                               <div className="text-center p-8 glass-panel rounded-lg">
                                  <Spinner />
                                  <p className="mt-4 text-indigo-300">{t('generatingHomework')}</p>
                               </div>
                            )}
                            {homework && <PracticalHomework topic={selectedTopic} course={course} />}
                          </div>
                        )}
                    </div>
                </div>
            )}
        </div>
      
        {/* Action Footer */}
        {!isTakingQuiz && (
            <footer className="flex-shrink-0 bg-gray-950/50 backdrop-blur-sm p-3 border-t border-gray-700/50 z-10">
                <div className="container mx-auto flex items-center justify-center gap-3">
                    {!completed ? (
                        <>
                            <button
                                onClick={handleExpandTopic}
                                disabled={expandingTopicId === selectedTopic.id}
                                className="px-4 py-2 text-sm w-full rounded-lg font-semibold flex items-center justify-center space-x-2 transition bg-purple-600 hover:bg-purple-500 text-white disabled:bg-purple-600/50 disabled:cursor-wait"
                            >
                                {expandingTopicId === selectedTopic.id ? <Spinner size="sm" /> : <SparklesIcon className="h-5 w-5"/>}
                                <span>{expandingTopicId === selectedTopic.id ? t('expandingTopic') : t('explainMore')}</span>
                            </button>
                            <button 
                                onClick={handleMarkComplete} 
                                className="px-4 py-2 text-sm w-full rounded-lg font-semibold flex items-center justify-center space-x-2 transition bg-green-600 hover:bg-green-500 text-white"
                            >
                                <CheckCircleIcon className="h-5 w-5"/>
                                <span>{t('markAsComplete')}</span>
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => setIsTakingQuiz(true)}
                            className="px-4 py-2 text-sm w-full rounded-lg font-semibold flex items-center justify-center space-x-2 transition btn-primary animate-subtle-pulse"
                        >
                            <SparklesIcon className="h-5 w-5"/>
                            <span>{t('takeQuiz')}</span>
                        </button>
                    )}
                </div>
            </footer>
        )}

        {/* Topics Bottom Sheet */}
        {isTopicsOpen && (
            <div className="fixed inset-0 bg-black/60 z-40" onClick={() => setIsTopicsOpen(false)}>
                <div className="absolute bottom-0 left-0 right-0 glass-panel rounded-t-2xl p-4 max-h-[60%] flex flex-col animate-fade-in-up" onClick={e => e.stopPropagation()}>
                    <div className="w-12 h-1.5 bg-gray-600 rounded-full mx-auto mb-4"></div>
                    <h3 className="text-xl font-bold text-white mb-4">{t('topics')}</h3>
                    <ul className="space-y-2 overflow-y-auto">
                        {course.topics.map((topic, index) => (
                        <li key={topic.id}>
                            <button
                            onClick={() => handleSelectTopic(topic)}
                            className={`w-full text-left p-3 rounded-md transition flex items-center space-x-3 ${selectedTopic.id === topic.id ? 'bg-indigo-600 text-white' : 'hover:bg-white/5 text-gray-300'}`}
                            >
                            {isTopicCompleted(topic.id) ? <CheckCircleIcon className="h-5 w-5 text-green-400 flex-shrink-0 animate-pop-in" /> : <span className="text-indigo-400 font-mono text-sm w-5 text-center flex-shrink-0">{index + 1}.</span>}
                            <span className="flex-grow">{topic.title}</span>
                            </button>
                        </li>
                        ))}
                    </ul>
                </div>
            </div>
        )}
      
      {/* AI Assistant & Notifications */}
      {newlyAwardedBadge && <BadgeNotification badge={newlyAwardedBadge} t={t} />}
      <div className="fixed bottom-20 md:bottom-8 right-4 z-50">
          {isAssistantOpen && <AiAssistant course={course} topic={selectedTopic} onClose={() => setIsAssistantOpen(false)} />}
          {!isAssistantOpen && !isTakingQuiz && (
            <button
                onClick={() => setIsAssistantOpen(true)}
                className="btn-primary rounded-full p-4 shadow-lg animate-subtle-pulse"
                aria-label={t('openAIAssistant')}
            >
                <SparklesIcon className="h-6 w-6"/>
            </button>
          )}
      </div>
    </div>
  );
};

export default LearningInterface;
