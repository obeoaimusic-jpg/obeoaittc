import React, { useState } from 'react';
import { Course, Topic, Difficulty, Language, PracticalWorkIntensity, CourseType } from '../../types';
import { DIFFICULTY_OPTIONS, SUPPORTED_LANGUAGES, PRACTICAL_WORK_INTENSITY_OPTIONS, COMPETITIVE_EXAMS } from '../../constants';
import AudioPlayer from '../AudioPlayer';
import { useAppContext } from '../../context';
import { VideoIcon, SparklesIcon, LanguageIcon } from '../icons';
import Spinner from '../Spinner';
import * as geminiService from '../../services/geminiService';
import LanguageToolsModal from '../LanguageToolsModal';


interface LanguageToolsState {
    isOpen: boolean;
    topicId: string | null;
    initialText: string;
}

interface CourseEditorProps {
  course: Course;
  onBack: () => void;
}

const CourseEditor: React.FC<CourseEditorProps> = ({ course, onBack }) => {
  const [editableCourse, setEditableCourse] = useState<Course>(course);
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');
  const [regenerating, setRegenerating] = useState<{ [topicId: string]: { text?: boolean, image?: boolean, audio?: boolean } }>({});
  const [expandingTopicId, setExpandingTopicId] = useState<string | null>(null);
  const [languageToolsState, setLanguageToolsState] = useState<LanguageToolsState>({ isOpen: false, topicId: null, initialText: '' });
  const { state, dispatch, t } = useAppContext();
  const { systemSafetyInstruction, settings } = state;

  const handleTextChange = (topicId: string, newText: string) => {
    setEditableCourse(prev => ({
      ...prev,
      topics: prev.topics.map(t => t.id === topicId ? { ...t, textContent: newText } : t)
    }));
  };

  const handleIntensityChange = (topicId: string, newIntensity: PracticalWorkIntensity) => {
    setEditableCourse(prev => ({
      ...prev,
      topics: prev.topics.map(t => t.id === topicId ? { ...t, practicalWorkIntensity: newIntensity } : t)
    }));
  };

  const handleDifficultyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setEditableCourse(prev => ({
      ...prev,
      difficulty: e.target.value as Difficulty,
    }));
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setEditableCourse(prev => ({
      ...prev,
      language: e.target.value as Language,
    }));
  };

  const handleExamIdChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setEditableCourse(prev => ({
        ...prev,
        examId: e.target.value,
    }));
  };

  const handleSave = () => {
    dispatch({ type: 'UPDATE_COURSE', payload: editableCourse });
    onBack();
  };
  
  const handleExport = async (topic: Topic) => {
    try {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
            await (window as any).aistudio.openSelectKey();
        }
    } catch (e) {
        console.error("API key selection failed", e);
        alert("Could not verify API key. Please try again.");
        return;
    }

    setExportStatus('exporting');
    try {
        const videoUri = await geminiService.generateVideoForTopic(topic, editableCourse);
        const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);

        if (!response.ok) {
            if (response.status === 404 || response.status === 400) { // 400 can also indicate API key issues
                 alert("Export failed. Your API key might be invalid or missing required permissions. Please select a valid key and try again.");
                await (window as any).aistudio.openSelectKey();
                 setExportStatus('error');
                 return;
            }
            throw new Error(`Failed to download video: ${response.statusText}`);
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `${topic.title.replace(/\s+/g, '_')}.mp4`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        setExportStatus('success');
    } catch (error: any) {
        console.error("Video export failed:", error);
        if (error.message && error.message.includes("Requested entity was not found")) {
            alert("Video generation failed. Your API key may be invalid or missing required permissions. Please select a valid key and try again.");
            // Re-trigger the key selection dialog for the user.
            await (window as any).aistudio.openSelectKey();
        }
        setExportStatus('error');
    } finally {
        setTimeout(() => setExportStatus('idle'), 4000);
    }
  };

  const handleExpandTopic = async (topic: Topic) => {
    setExpandingTopicId(topic.id);
    try {
      const { expandedText, characters: newCharacters, dynamicContent: newDynamicContent } = await geminiService.expandTopicContent(
        topic.title,
        topic.textContent,
        editableCourse.ageGroup,
        editableCourse.language,
        systemSafetyInstruction,
        editableCourse.difficulty
      );
      
      if (!expandedText || !expandedText.trim()) {
          throw new Error("AI returned empty content for expansion.");
      }

      const newTextContent = topic.textContent + "\n\n" + expandedText;
      
      // Merge character lists, ensuring no duplicates and a max of 2 for TTS.
      const combinedCharacters = Array.from(new Set([...(topic.characters || []), ...(newCharacters || [])])).slice(0, 2);

      const oldDynamicContent = topic.dynamicContent || {};
      const mergedDynamicContent = {
          vocabulary: [
              ...(oldDynamicContent.vocabulary || []),
              ...(newDynamicContent?.vocabulary || [])
          ].filter((v, i, a) => a.findIndex(t => t.word === v.word) === i), // de-duplicate
          dialogues: [
              ...(oldDynamicContent.dialogues || []),
              ...(newDynamicContent?.dialogues || [])
          ],
          formulas: [
              ...(oldDynamicContent.formulas || []),
              ...(newDynamicContent?.formulas || [])
          ].filter((f, i, a) => a.findIndex(t => t.formula === f.formula) === i), // de-duplicate
      };

      const topicForAudio = { textContent: newTextContent, characters: combinedCharacters };
      // Add a small delay to avoid hitting rate limits.
      await new Promise(resolve => setTimeout(resolve, 2000));
      const newAudioBase64 = await geminiService.generateAudio(topicForAudio, editableCourse.ageGroup);
      
      setEditableCourse(prev => ({
        ...prev,
        topics: prev.topics.map(t => 
          t.id === topic.id 
            ? { ...t, textContent: newTextContent, audioBase64: newAudioBase64, characters: combinedCharacters, dynamicContent: mergedDynamicContent } 
            : t
        )
      }));

    } catch (e) {
      console.error("Failed to expand topic", e);
      alert("Failed to expand the topic content. Please try again.");
    } finally {
      setExpandingTopicId(null);
    }
  };


  const handleRegenerateText = async (topic: Topic) => {
    setRegenerating(prev => ({ ...prev, [topic.id]: { ...prev[topic.id], text: true } }));
    try {
      const [newTopicData] = await geminiService.generateCourseTopics(topic.title, editableCourse.ageGroup, editableCourse.language, systemSafetyInstruction, editableCourse.difficulty);
      if (!newTopicData) throw new Error("AI did not return topic data.");

      // Add a small delay to avoid hitting rate limits on rapid regeneration.
      await new Promise(resolve => setTimeout(resolve, 2000));
      const newAudioBase64 = await geminiService.generateAudio(newTopicData, editableCourse.ageGroup);

      setEditableCourse(prev => ({
        ...prev,
        topics: prev.topics.map(t => 
          t.id === topic.id 
            ? { 
                ...t, 
                textContent: newTopicData.textContent, 
                imagePrompt: newTopicData.imagePrompt,
                characters: newTopicData.characters,
                audioBase64: newAudioBase64,
              } 
            : t
        )
      }));
    } catch (e) {
      console.error("Failed to regenerate text content", e);
      alert("Failed to regenerate text content.");
    } finally {
      setRegenerating(prev => ({ ...prev, [topic.id]: { ...prev[topic.id], text: false } }));
    }
  };

  const handleRegenerateImage = async (topic: Topic) => {
    if (!topic.imagePrompt) return;
    setRegenerating(prev => ({ ...prev, [topic.id]: { ...prev[topic.id], image: true } }));
    try {
      const newImageBase64 = await geminiService.generateImage(topic.imagePrompt);
      setEditableCourse(prev => ({
        ...prev,
        topics: prev.topics.map(t => t.id === topic.id ? { ...t, imageBase64: newImageBase64 } : t)
      }));
    } catch (e) {
      console.error("Failed to regenerate image", e);
      alert("Failed to regenerate image.");
    } finally {
      setRegenerating(prev => ({ ...prev, [topic.id]: { ...prev[topic.id], image: false } }));
    }
  };

  const handleRegenerateAudio = async (topic: Topic) => {
    setRegenerating(prev => ({ ...prev, [topic.id]: { ...prev[topic.id], audio: true } }));
    try {
      const newAudioBase64 = await geminiService.generateAudio(topic, editableCourse.ageGroup);
      setEditableCourse(prev => ({
        ...prev,
        topics: prev.topics.map(t => t.id === topic.id ? { ...t, audioBase64: newAudioBase64 } : t)
      }));
    } catch (e) {
      console.error("Failed to regenerate audio", e);
      alert("Failed to regenerate audio.");
    } finally {
      setRegenerating(prev => ({ ...prev, [topic.id]: { ...prev[topic.id], audio: false } }));
    }
  };

  const openLanguageTools = (topic: Topic) => {
    setLanguageToolsState({
        isOpen: true,
        topicId: topic.id,
        initialText: topic.textContent,
    });
  };

  const closeLanguageTools = () => {
    setLanguageToolsState({ isOpen: false, topicId: null, initialText: '' });
  };
  
  const applyLanguageToolsChanges = (newText: string) => {
    if (languageToolsState.topicId) {
        handleTextChange(languageToolsState.topicId, newText);
    }
  };


  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
        <div>
          <button onClick={onBack} className="text-sm font-semibold text-gray-300 hover:text-white mb-2">&larr; {t('backToDashboard')}</button>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{editableCourse.title}</h2>
          <p className="text-indigo-300 text-sm">{editableCourse.subject} - {editableCourse.grade}</p>
          <div className="mt-3 flex flex-wrap gap-4">
            <div>
              <label htmlFor="difficulty-select" className="text-sm font-semibold text-gray-300 mr-2">{t('difficulty')}:</label>
              <select
                  id="difficulty-select"
                  value={editableCourse.difficulty}
                  onChange={handleDifficultyChange}
                  className="form-input text-sm rounded-md p-2"
              >
                  {DIFFICULTY_OPTIONS.map(d => <option key={d} value={d} className="bg-gray-800">{d}</option>)}
              </select>
            </div>
             <div>
                <label htmlFor="language-select" className="text-sm font-semibold text-gray-300 mr-2">{t('language')}:</label>
                <select
                    id="language-select"
                    value={editableCourse.language}
                    onChange={handleLanguageChange}
                    className="form-input text-sm rounded-md p-2"
                >
                    {SUPPORTED_LANGUAGES.map(lang => <option key={lang.code} value={lang.code} className="bg-gray-800">{lang.name}</option>)}
                </select>
            </div>
            {editableCourse.courseType === CourseType.ExamPrep && (
                <div>
                    <label htmlFor="exam-select" className="text-sm font-semibold text-gray-300 mr-2">{t('linkToExam')}:</label>
                    <select
                        id="exam-select"
                        value={editableCourse.examId || ''}
                        onChange={handleExamIdChange}
                        className="form-input text-sm rounded-md p-2"
                    >
                         {COMPETITIVE_EXAMS.map(exam => <option key={exam.id} value={exam.id} className="bg-gray-800">{exam.name}</option>)}
                    </select>
                </div>
            )}
          </div>
        </div>
        <button onClick={handleSave} className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-500 transition self-start md:self-center">{t('saveChanges')}</button>
      </div>
      
      <div className="space-y-8">
        {editableCourse.topics.map(topic => (
          <div key={topic.id} className="content-card p-4 md:p-6 rounded-lg shadow-lg">
            <h3 className="text-xl md:text-2xl font-bold text-indigo-400 mb-4">{topic.title}</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <div className="relative mb-4">
                    {topic.imageBase64 && (
                    <img src={`data:image/png;base64,${topic.imageBase64}`} alt={topic.title} className="rounded-lg w-full h-auto object-cover" />
                    )}
                     <button 
                        onClick={() => handleRegenerateImage(topic)} 
                        disabled={regenerating[topic.id]?.image}
                        className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm rounded-full p-1.5 text-white hover:bg-black/70 transition-colors"
                        title={t('regenerateImage')}
                    >
                        {regenerating[topic.id]?.image ? <Spinner size="sm" /> : <SparklesIcon className="h-5 w-5" />}
                    </button>
                </div>
                 <div className="flex items-center space-x-3 mb-4">
                    {topic.audioBase64 && <AudioPlayer audioBase64={topic.audioBase64} />}
                    <button 
                        onClick={() => handleRegenerateAudio(topic)} 
                        disabled={regenerating[topic.id]?.audio}
                        className="bg-white/5 rounded-full p-1.5 text-white hover:bg-white/10 transition-colors"
                        title={t('regenerateAudio')}
                    >
                        {regenerating[topic.id]?.audio ? <Spinner size="sm" /> : <SparklesIcon className="h-5 w-5" />}
                    </button>
                    {settings.isVideoExportEnabled && (
                        <button 
                            onClick={() => handleExport(topic)}
                            disabled={exportStatus === 'exporting'}
                            className="ml-auto flex items-center space-x-2 bg-white/5 text-white px-3 py-1.5 rounded-lg font-semibold hover:bg-white/10 transition text-xs disabled:opacity-50 disabled:cursor-wait"
                        >
                            {exportStatus === 'exporting' ? <Spinner size="sm" /> : <VideoIcon className="h-4 w-4" />}
                            <span>
                                {exportStatus === 'exporting' ? t('exportingVideo') :
                                exportStatus === 'success' ? t('videoExportSuccess') :
                                exportStatus === 'error' ? t('videoExportError') : t('exportAsVideo')}
                            </span>
                        </button>
                    )}
                  </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                    <label className="text-sm font-semibold text-gray-300 block">{t('lessonTextEditable')}</label>
                    <div className="flex items-center space-x-2">
                         <button
                            onClick={() => openLanguageTools(topic)}
                            className="flex items-center space-x-1.5 bg-white/5 text-white px-2 py-1 rounded-md font-semibold hover:bg-white/10 transition text-xs"
                            title={t('languageTools')}
                        >
                            <LanguageIcon className="h-4 w-4" />
                        </button>
                         <button
                            onClick={() => handleExpandTopic(topic)}
                            disabled={expandingTopicId === topic.id || regenerating[topic.id]?.text}
                            className="flex items-center space-x-1.5 bg-white/5 text-white px-2 py-1 rounded-md font-semibold hover:bg-white/10 transition text-xs disabled:opacity-50"
                            title={t('expand')}
                        >
                            {expandingTopicId === topic.id ? <Spinner size="sm" /> : <SparklesIcon className="h-4 w-4" />}
                            <span>{t('expand')}</span>
                        </button>
                        <button
                            onClick={() => handleRegenerateText(topic)}
                            disabled={regenerating[topic.id]?.text || expandingTopicId === topic.id}
                            className="flex items-center space-x-1.5 bg-white/5 text-white px-2 py-1 rounded-md font-semibold hover:bg-white/10 transition text-xs disabled:opacity-50"
                            title={t('regenerateText')}
                        >
                            {regenerating[topic.id]?.text ? <Spinner size="sm" /> : <SparklesIcon className="h-4 w-4" />}
                            <span>{t('regenerate')}</span>
                        </button>
                    </div>
                </div>
                <textarea
                  value={topic.textContent}
                  onChange={e => handleTextChange(topic.id, e.target.value)}
                  className="w-full form-input p-3 rounded-md text-gray-200 h-64 lg:h-[calc(100%-80px)] min-h-[200px] resize-y"
                />
                 <div className="mt-2">
                    <label htmlFor={`intensity-${topic.id}`} className="text-sm font-semibold text-gray-300 mr-2">{t('homeworkIntensity')}:</label>
                    <select
                        id={`intensity-${topic.id}`}
                        value={topic.practicalWorkIntensity}
                        onChange={(e) => handleIntensityChange(topic.id, e.target.value as PracticalWorkIntensity)}
                        className="form-input text-sm rounded-md p-2"
                    >
                        {PRACTICAL_WORK_INTENSITY_OPTIONS.map(intensity => (
                            <option key={intensity} value={intensity} className="bg-gray-800">{t(intensity)}</option>
                        ))}
                    </select>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {languageToolsState.isOpen && (
          <LanguageToolsModal 
            initialText={languageToolsState.initialText}
            onApply={applyLanguageToolsChanges}
            onClose={closeLanguageTools}
            title={editableCourse.topics.find(t => t.id === languageToolsState.topicId)?.title || ''}
          />
      )}
    </div>
  );
};

export default CourseEditor;