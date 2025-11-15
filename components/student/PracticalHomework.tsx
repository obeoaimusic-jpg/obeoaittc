import React from 'react';
import { Course, Topic } from '../../types';
import { useAppContext } from '../../context';
import { CheckCircleIcon } from '../icons';

interface PracticalHomeworkProps {
    topic: Topic;
    course: Course;
}

const PracticalHomework: React.FC<PracticalHomeworkProps> = ({ topic, course }) => {
    const { state, dispatch, currentUser, t } = useAppContext();
    const homework = state.studentProgress[currentUser.id]?.courses[course.id]?.practicalHomework?.[topic.id];

    if (!homework) return null;

    const handleCompleteHomework = () => {
        if (homework.isCompleted) return;
        dispatch({
            type: 'COMPLETE_HOMEWORK',
            payload: {
                studentId: currentUser.id,
                courseId: course.id,
                topicId: topic.id,
            }
        });
    };

    return (
        <div className="glass-panel p-6 rounded-lg animate-fade-in-up">
            <h3 className="text-xl font-bold text-purple-300 mb-4">{t('practicalHomework')}</h3>
            <p className="text-gray-200 whitespace-pre-wrap leading-relaxed">{homework.assignment}</p>
            <div className="mt-6 text-center">
                <button
                    onClick={handleCompleteHomework}
                    disabled={homework.isCompleted}
                    className={`px-6 py-3 text-sm rounded-lg font-semibold flex items-center justify-center space-x-2 transition w-full sm:w-auto mx-auto ${homework.isCompleted ? 'bg-green-500/30 text-green-300 cursor-default' : 'bg-green-600 hover:bg-green-500 text-white'}`}
                >
                    <CheckCircleIcon className="h-5 w-5" />
                    <span>{homework.isCompleted ? t('homeworkCompleted') : t('markAsDone')}</span>
                </button>
            </div>
        </div>
    );
};

export default PracticalHomework;
