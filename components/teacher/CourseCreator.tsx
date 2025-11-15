import React, { useState } from 'react';
import { AgeGroup, Topic, Difficulty, Language, PracticalWorkIntensity, CourseType } from '../../types';
import { AGE_GROUP_OPTIONS, DIFFICULTY_OPTIONS, SUPPORTED_LANGUAGES, COMPETITIVE_EXAMS } from '../../constants';
import * as geminiService from '../../services/geminiService';
import Spinner from '../Spinner';
import { SparklesIcon, LanguageIcon } from '../icons';
import { useAppContext } from '../../context';
import LanguageToolsModal from '../LanguageToolsModal';

interface CourseCreatorProps {
  onBack: () => void;
}

const CourseCreator: React.FC<CourseCreatorProps> = ({ onBack }) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(AgeGroup.MiddleSchool);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Medium);
  const [courseLanguage, setCourseLanguage] = useState<Language>(Language.EN);
  const [courseType, setCourseType] = useState<CourseType>(CourseType.Standard);
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [outline, setOutline] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progressMessage, setProgressMessage] = useState('');
  const [isLanguageToolsOpen, setIsLanguageToolsOpen] = useState(false);
  const { state, dispatch, t, currentUser } = useAppContext();
  const { systemSafetyInstruction } = state;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !subject || !grade || !outline || (courseType === CourseType.ExamPrep && !selectedExamId)) {
      setError(t('fillAllFieldsError'));
      return;
    }
    setError(null);
    setIsLoading(true);
    setProgressMessage(t('generatingCourseMessage'));

    try {
      const generatedTopics = await geminiService.generateCourseTopics(outline, ageGroup, courseLanguage, systemSafetyInstruction, difficulty);
      
      const newTopics: Topic[] = [];
      for (const [index, topic] of generatedTopics.entries()) {
          setProgressMessage(t('generatingTopicProgress', { current: index + 1, total: generatedTopics.length }));
          
          // Add a delay between processing each topic to avoid hitting rate limits.
          if (index > 0) {
            await new Promise(resolve => setTimeout(resolve, 3000)); // 3-second delay
          }

          // Generate image and audio sequentially to avoid rate limiting
          const imageBase64 = await geminiService.generateImage(topic.imagePrompt);
          await new Promise(resolve => setTimeout(resolve, 2000)); // 2-second delay
          const audioBase64 = await geminiService.generateAudio(topic, ageGroup);

          newTopics.push({
            id: `topic-${Date.now()}-${index}`,
            ...topic,
            imageBase64,
            audioBase64,
            practicalWorkIntensity: PracticalWorkIntensity.None,
          });
      }

      const newCourse = {
        id: `course-${Date.now()}`,
        title,
        subject,
        grade,
        ageGroup,
        difficulty,
        language: courseLanguage,
        teacherId: currentUser.id,
        topics: newTopics,
        createdAt: Date.now(),
        courseType,
        examId: courseType === CourseType.ExamPrep ? selectedExamId : undefined,
      };

      dispatch({ type: 'ADD_COURSE', payload: newCourse });
      onBack();

    } catch (err) {
      console.error(err);
      setError(t('generationError'));
    } finally {
      setIsLoading(false);
      setProgressMessage('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto glass-panel p-6 rounded-lg shadow-2xl animate-fade-in">
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-2xl md:text-3xl font-bold text-white">{t('createCourseWithAI')}</h2>
        <button type="button" onClick={onBack} className="text-sm font-semibold text-gray-300 hover:text-white">&larr; {t('backToDashboard')}</button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-300">{t('courseType')}</label>
            <div className="flex items-center space-x-2 bg-gray-800/50 p-1 rounded-lg">
                <button type="button" onClick={() => setCourseType(CourseType.Standard)} className={`w-full p-2 rounded-md font-semibold text-sm transition ${courseType === CourseType.Standard ? 'bg-indigo-600 text-white' : 'text-gray-300'}`}>{t('standard')}</button>
                <button type="button" onClick={() => setCourseType(CourseType.ExamPrep)} className={`w-full p-2 rounded-md font-semibold text-sm transition ${courseType === CourseType.ExamPrep ? 'bg-indigo-600 text-white' : 'text-gray-300'}`}>{t('examPrep')}</button>
            </div>
        </div>
        {courseType === CourseType.ExamPrep && (
             <div className="space-y-2 animate-fade-in">
                <label htmlFor="exam-select" className="text-sm font-semibold text-gray-300">{t('linkToExam')}</label>
                 <select 
                    id="exam-select"
                    value={selectedExamId} 
                    onChange={e => setSelectedExamId(e.target.value)} 
                    className="w-full form-input p-3 rounded-md text-white"
                    required
                >
                    <option value="" disabled>{t('selectAnExam')}</option>
                    {COMPETITIVE_EXAMS.map(exam => <option key={exam.id} value={exam.id}>{exam.name}</option>)}
                </select>
            </div>
        )}
        <input type="text" placeholder={t('courseTitlePlaceholder')} value={title} onChange={e => setTitle(e.target.value)} className="w-full form-input p-3 rounded-md text-white placeholder-gray-400" required />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" placeholder={t('subjectPlaceholder')} value={subject} onChange={e => setSubject(e.target.value)} className="w-full form-input p-3 rounded-md text-white placeholder-gray-400" required />
          <input type="text" placeholder={t('gradePlaceholder')} value={grade} onChange={e => setGrade(e.target.value)} className="w-full form-input p-3 rounded-md text-white placeholder-gray-400" required />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select value={ageGroup} onChange={e => setAgeGroup(e.target.value as AgeGroup)} className="w-full form-input p-3 rounded-md text-white">
            {AGE_GROUP_OPTIONS.map(ag => <option key={ag} value={ag}>{ag}</option>)}
          </select>
          <select value={difficulty} onChange={e => setDifficulty(e.target.value as Difficulty)} className="w-full form-input p-3 rounded-md text-white">
            {DIFFICULTY_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={courseLanguage} onChange={e => setCourseLanguage(e.target.value as Language)} className="w-full form-input p-3 rounded-md text-white">
            {SUPPORTED_LANGUAGES.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
          </select>
        </div>
        <div>
          <div className="flex justify-between items-center mb-1">
            <label htmlFor="course-outline" className="text-sm font-semibold text-gray-300">{t('courseOutline')}</label>
            <button
              type="button"
              onClick={() => setIsLanguageToolsOpen(true)}
              className="flex items-center space-x-1.5 bg-white/5 text-white px-2 py-1 rounded-md font-semibold hover:bg-white/10 transition text-xs"
              title={t('languageTools')}
            >
              <LanguageIcon className="h-4 w-4" />
              <span>{t('languageTools')}</span>
            </button>
          </div>
          <textarea
            id="course-outline"
            placeholder={t('outlinePlaceholder')}
            value={outline}
            onChange={e => setOutline(e.target.value)}
            className="w-full form-input p-3 rounded-md text-white placeholder-gray-400 h-40 resize-y"
            required
          />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <div className="pt-2">
          <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center space-x-2 btn-primary px-6 py-3 rounded-lg font-semibold">
            {isLoading ? <Spinner size="sm" /> : <SparklesIcon className="h-5 w-5" />}
            <span>{isLoading ? t('generatingMagic') : t('generateCourse')}</span>
          </button>
        </div>
      </form>
      {isLoading && <p className="text-center mt-4 text-indigo-300 text-sm">{progressMessage}</p>}

      {isLanguageToolsOpen && (
        <LanguageToolsModal
          initialText={outline}
          onApply={(newText) => setOutline(newText)}
          onClose={() => setIsLanguageToolsOpen(false)}
          title={t('courseOutline')}
        />
      )}
    </div>
  );
};

export default CourseCreator;