import React, { useState, useEffect } from 'react';
import { Topic, QuizQuestion, Course } from '../../types';
import * as geminiService from '../../services/geminiService';
import Spinner from '../Spinner';
import { useAppContext } from '../../context';
import { CheckCircleIcon, XCircleIcon } from '../icons';

interface QuizProps {
    topic: Topic;
    course: Course;
    onQuizComplete: (score: number) => void;
}

const Quiz: React.FC<QuizProps> = ({ topic, course, onQuizComplete }) => {
    const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<number | string | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [score, setScore] = useState(0);
    const { state, t } = useAppContext();
    const { systemSafetyInstruction } = state;

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                const generatedQuestions = await geminiService.generateQuiz(topic, course.ageGroup, course.language, systemSafetyInstruction, course.difficulty);
                setQuestions(generatedQuestions);
            } catch (err) {
                console.error("Failed to generate quiz:", err);
                setError(t('quizGenerationError'));
            } finally {
                setIsLoading(false);
            }
        };
        fetchQuiz();
    }, [topic, course.ageGroup, course.language, t, systemSafetyInstruction, course.difficulty]);

    const handleAnswerSubmit = () => {
        if (selectedAnswer === null || !questions) return;
        
        const currentQuestion = questions[currentQuestionIndex];
        let isCorrect = false;

        if (currentQuestion.type === 'mcq') {
            isCorrect = selectedAnswer === currentQuestion.correctAnswerIndex;
        } else { // 'fitb'
            isCorrect = typeof selectedAnswer === 'string' && selectedAnswer.trim().toLowerCase() === currentQuestion.answer.toLowerCase();
        }

        if (isCorrect) {
            setScore(prev => prev + 1);
        }
        setShowResult(true);
    };

    const handleNextQuestion = () => {
        setShowResult(false);
        setSelectedAnswer(null);
        if (questions && currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            // Quiz finished
            const finalScore = Math.round((score / (questions?.length || 1)) * 100);
            onQuizComplete(finalScore);
        }
    };
    
    if (isLoading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    if (error) return <p className="text-red-400 text-center">{error}</p>;
    if (!questions || questions.length === 0) return <p className="text-gray-400 text-center">{t('noQuizAvailable')}</p>;

    const currentQuestion = questions[currentQuestionIndex];

    return (
        <div className="max-w-2xl mx-auto animate-fade-in">
            <h2 className="text-3xl font-bold text-indigo-300 mb-2">{t('quizFor', { topicTitle: topic.title })}</h2>
            <p className="text-gray-400 mb-6">{t('questionOf', { current: currentQuestionIndex + 1, total: questions.length })}</p>

            <div className="glass-panel p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-white mb-4 whitespace-pre-wrap">{currentQuestion.question}</h3>
                
                {currentQuestion.type === 'mcq' ? (
                    <div className="space-y-3">
                        {currentQuestion.options.map((option, index) => {
                            const isCorrect = index === currentQuestion.correctAnswerIndex;
                            const isSelected = index === selectedAnswer;
                            let buttonClass = "w-full text-left p-3 rounded-md transition border-2 border-transparent bg-white/5 hover:bg-white/10 flex items-center justify-between space-x-3";
                            if (showResult) {
                                if (isCorrect) buttonClass = "w-full text-left p-3 rounded-md border-2 border-green-500 bg-green-500/20 flex items-center justify-between space-x-3";
                                else if (isSelected && !isCorrect) buttonClass = "w-full text-left p-3 rounded-md border-2 border-red-500 bg-red-500/20 flex items-center justify-between space-x-3";
                            } else if (isSelected) {
                                buttonClass += " ring-2 ring-indigo-400";
                            }

                            return (
                                <button key={index} onClick={() => !showResult && setSelectedAnswer(index)} disabled={showResult} className={buttonClass}>
                                    <span className="flex-grow">{option}</span>
                                    {showResult && isCorrect && <CheckCircleIcon className="h-6 w-6 text-green-400 flex-shrink-0" />}
                                    {showResult && isSelected && !isCorrect && <XCircleIcon className="h-6 w-6 text-red-400 flex-shrink-0" />}
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <div>
                        <input
                            type="text"
                            value={typeof selectedAnswer === 'string' ? selectedAnswer : ''}
                            onChange={(e) => !showResult && setSelectedAnswer(e.target.value)}
                            disabled={showResult}
                            className="w-full form-input p-3 rounded-md text-white placeholder-gray-400"
                            placeholder={t('typeYourAnswer')}
                        />
                        {showResult && (
                            <div className="mt-3 text-sm p-3 rounded-md bg-white/5">
                                {t('correctAnswer')} <strong className="text-green-400">{currentQuestion.answer}</strong>
                            </div>
                        )}
                    </div>
                )}
            </div>
            
            <div className="mt-6 text-right">
                {showResult ? (
                     <button onClick={handleNextQuestion} className="btn-primary px-6 py-2 rounded-lg font-semibold">
                        {currentQuestionIndex === questions.length - 1 ? t('finishQuiz') : t('nextQuestion')}
                    </button>
                ) : (
                    <button 
                        onClick={handleAnswerSubmit} 
                        disabled={selectedAnswer === null || selectedAnswer === ''} 
                        className="btn-primary px-6 py-2 rounded-lg font-semibold"
                    >
                        {t('submitAnswer')}
                    </button>
                )}
            </div>
        </div>
    );
};

export default Quiz;