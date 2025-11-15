import React, { useState, useMemo } from 'react';
import { Course } from '../../types';
import { useAppContext } from '../../context';
import LiveTranscript from '../LiveTranscript';
import { SendIcon } from '../icons';
import Spinner from '../Spinner';

interface TextClassroomHostProps {
    course: Course;
    onEndSession: () => void;
}

const TextClassroomHost: React.FC<TextClassroomHostProps> = ({ course, onEndSession }) => {
    const { t, currentUser, dispatch } = useAppContext();
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSend = () => {
        if (!inputText.trim()) return;
        
        const message = {
            userId: currentUser.id,
            userName: currentUser.name,
            text: inputText,
            isAI: false,
            timestamp: Date.now(),
        };
        
        dispatch({ type: 'ADD_COMPLETE_TRANSCRIPT_MESSAGE', payload: message });
        setInputText('');
    };

    return (
        <div className="flex flex-col h-full animate-fade-in space-y-4">
            <div className="flex-shrink-0">
                <h2 className="text-2xl font-bold text-white">{t('textClassroom')}: {course.title}</h2>
                <p className="text-gray-400">{t('youAreTheHost')}</p>
            </div>

            <LiveTranscript />

            <div className="flex-shrink-0 space-y-3">
                 <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={inputText}
                        onChange={e => setInputText(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
                        placeholder="Type a message to the class..."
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
                <button
                    onClick={onEndSession}
                    className="w-full bg-red-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-red-500 transition"
                >
                    {t('endSession')}
                </button>
            </div>
        </div>
    );
};

export default TextClassroomHost;