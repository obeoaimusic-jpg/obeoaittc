import React from 'react';
import { Course } from '../../types';
import { useAppContext } from '../../context';
import LiveTranscript from '../LiveTranscript';

interface LiveClassroomHostProps {
    course: Course;
    onEndSession: () => void;
}

const LiveClassroomHost: React.FC<LiveClassroomHostProps> = ({ course, onEndSession }) => {
    const { t } = useAppContext();

    return (
        <div className="flex flex-col h-full animate-fade-in space-y-4">
             <div className="flex-shrink-0">
                <h2 className="text-2xl font-bold text-white">{t('liveClassroom')}: {course.title}</h2>
                <p className="text-gray-400">{t('youAreTheHost')}</p>
            </div>
            
            <LiveTranscript />

            <div className="flex-shrink-0">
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

export default LiveClassroomHost;