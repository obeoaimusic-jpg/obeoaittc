import React, { useState, useMemo } from 'react';
import { Course } from '../../types';
import { useAppContext } from '../../context';
import LiveTranscript from '../LiveTranscript';
import * as geminiService from '../../services/geminiService';
import { SendIcon } from '../icons';
import Spinner from '../Spinner';

interface TextClassroomParticipantProps {
    course: Course;
    onExit: () => void;
}

const TextClassroomParticipant: React.FC<TextClassroomParticipantProps> = ({ course, onExit }) => {
    const { t, currentUser, state, dispatch } = useAppContext();
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const courseContext = useMemo(() => {
        return course.topics.map(t => `Topic: ${t.title}\nContent: ${t.textContent}`).join('\n\n');
    }, [course.topics]);

    const handleSend = async () => {
        if (!inputText.trim() || isLoading) return;

        const userMessage = {
            userId: currentUser.id,
            userName: currentUser.name,
            text: inputText,
            isAI: false,
            timestamp: Date.now(),
        };
        dispatch({ type: 'ADD_COMPLETE_TRANSCRIPT_MESSAGE', payload: userMessage });

        const question = inputText;
        setInputText('');
        setIsLoading(true);

        try {
            const aiResponseText = await geminiService.answerLiveTextMessage(question, courseContext, course.language, state.systemSafetyInstruction);
            const aiMessage = {
                userId: 'ai',
                userName: 'AI Assistant',
                text: aiResponseText,
                isAI: true,
                timestamp: Date.now(),
            };
            dispatch({ type: 'ADD_COMPLETE_TRANSCRIPT_MESSAGE', payload: aiMessage });
        } catch (error) {
            console.error("Error getting live answer:", error);
            const errorMessage = {
                userId: 'ai',
                userName: 'AI Assistant',
                text: t('answerError'),
                isAI: true,
                timestamp: Date.now(),
            };
            dispatch({ type: 'ADD_COMPLETE_TRANSCRIPT_MESSAGE', payload: errorMessage });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full animate-fade-in p-4 md:p-6 space-y-4">
            <div className="flex-shrink-0 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">{t('textClassroom')}: {course.title}</h2>
                <button onClick={onExit} className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-500 transition text-sm">{t('close')}</button>
            </div>
            
            <LiveTranscript />

            <div className="flex-shrink-0 flex items-center space-x-2">
                <input
                    type="text"
                    value={inputText}
                    onChange={e => setInputText(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
                    placeholder={t('askAQuestion')}
                    className="flex-grow form-input p-3 rounded-lg text-sm"
                    disabled={isLoading}
                />
                <button 
                    onClick={handleSend}
                    disabled={isLoading || !inputText.trim()}
                    className="btn-primary p-3 rounded-lg"
                >
                    {isLoading ? <Spinner size="sm" /> : <SendIcon className="h-5 w-5" />}
                </button>
            </div>
        </div>
    );
};

export default TextClassroomParticipant;