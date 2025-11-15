import React, { useState, useMemo } from 'react';
import { Course, CourseType } from '../../types';
import LearningInterface from './LearningInterface';
import { LogoIcon, LiveIcon, ChatBubbleLeftRightIcon } from '../icons';
import { useAppContext } from '../../context';
import Leaderboard from './Leaderboard';
import AchievementsPanel from './AchievementsPanel';
import LiveClassroomParticipant from './LiveClassroomParticipant';
import TextClassroomParticipant from './TextClassroomParticipant';
import PathwaysPanel from './PathwaysPanel';
import ExamPrepPanel from './ExamPrepPanel';

interface StudentPanelProps {
    activeTab: string;
}

const StudentCourses: React.FC<{ 
    onSelectCourse: (course: Course) => void;
    onJoinLiveSession: (course: Course) => void;
    onJoinTextSession: (course: Course) => void;
}> = ({ onSelectCourse, onJoinLiveSession, onJoinTextSession }) => {
    const { state, t, currentUser } = useAppContext();
    const { courses, studentProgress, settings } = state;

    const regularCourses = useMemo(() => courses.filter(c => c.courseType === CourseType.Standard), [courses]);
    
    const currentStudentProgress = useMemo(() => studentProgress[currentUser.id], [studentProgress, currentUser.id]);

    const { gamification } = currentStudentProgress;
    const levelProgress = ((gamification.points % 50) / 50) * 100;

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 animate-fade-in">
            <div className="glass-panel rounded-xl shadow-lg p-5">
                <h2 className="text-2xl font-bold text-white">{t('welcome', { name: currentUser.name.split(' ')[0] })}</h2>
                <p className="text-gray-400 mt-1 text-sm">{t('learningAdventure')}</p>
                {settings.isGamificationEnabled && (
                    <div className="mt-4">
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-indigo-300">{t('level', { level: gamification.level })}</span>
                            <span className="text-sm text-gray-400">{t('xp', { points: gamification.points })}</span>
                        </div>
                        <div className="w-full bg-black/20 rounded-full h-2.5">
                            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2.5 rounded-full" style={{ width: `${levelProgress}%` }}></div>
                        </div>
                    </div>
                )}
            </div>

            <div>
                <h3 className="text-2xl font-semibold mb-4 text-white">{t('myCourses')}</h3>
                {regularCourses.length > 0 ? (
                    <div className="space-y-4">
                        {regularCourses.map((course) => {
                            const courseProgress = currentStudentProgress.courses[course.id];
                            const completedTopics = courseProgress?.completedTopics.size || 0;
                            const progress = course.topics.length > 0 ? (completedTopics / course.topics.length) * 100 : 0;
                            
                            return (
                                <div key={course.id} className="content-card rounded-lg shadow-lg p-4 flex flex-col">
                                    <div className="flex-grow cursor-pointer" onClick={() => onSelectCourse(course)}>
                                        <h4 className="text-lg font-bold text-white">{course.title}</h4>
                                        <p className="text-indigo-300 text-xs mt-1">{course.subject} - {course.grade} - {course.difficulty}</p>
                                        <div className="mt-4">
                                            <div className="flex justify-between items-center mb-1 text-xs text-gray-400">
                                                <span>{t('progress')}</span>
                                                <span>{Math.round(progress)}%</span>
                                            </div>
                                            <div className="w-full bg-black/20 rounded-full h-1.5">
                                                <div className="bg-gradient-to-r from-green-400 to-teal-400 h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
                                            </div>
                                            <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Topic completion status">
                                                {course.topics.map(topic => {
                                                    const isCompleted = courseProgress?.completedTopics.has(topic.id);
                                                    return (
                                                        <div
                                                            key={topic.id}
                                                            title={topic.title}
                                                            className={`w-2.5 h-2.5 rounded-full transition-colors ${isCompleted ? 'bg-green-400' : 'bg-gray-600'}`}
                                                            aria-label={isCompleted ? `${topic.title} (Completed)` : `${topic.title} (Incomplete)`}
                                                        ></div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                     <div className="mt-4 grid grid-cols-2 gap-2 pt-4 border-t border-gray-700/50">
                                        {settings.isLiveVoiceClassroomEnabled && (
                                            <button onClick={() => onJoinLiveSession(course)} className="flex items-center justify-center space-x-2 bg-indigo-600/80 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-600 transition w-full text-sm">
                                                <LiveIcon className="h-5 w-5" /><span>{t('join')} {t('liveClassroom')}</span>
                                            </button>
                                        )}
                                        {settings.isTextClassroomEnabled && (
                                            <button onClick={() => onJoinTextSession(course)} className="flex items-center justify-center space-x-2 bg-purple-600/80 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-600 transition w-full text-sm">
                                                <ChatBubbleLeftRightIcon className="h-5 w-5" /><span>{t('join')} {t('textClassroom')}</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-12 glass-panel rounded-lg">
                        <LogoIcon className="mx-auto h-12 w-12 text-gray-500" />
                        <h3 className="mt-2 text-lg text-gray-300">{t('noCoursesAssigned')}</h3>
                        <p className="mt-1 text-sm text-gray-500">{t('checkBackSoon')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const StudentPanel: React.FC<StudentPanelProps> = ({ activeTab }) => {
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [classroomMode, setClassroomMode] = useState<'none' | 'live' | 'text'>('none');
    const { dispatch } = useAppContext();

    const handleSelectCourse = (course: Course) => {
        setSelectedCourse(course);
    };

    const handleJoinLiveSession = (course: Course) => {
        setSelectedCourse(course);
        setClassroomMode('live');
    };

    const handleJoinTextSession = (course: Course) => {
        setSelectedCourse(course);
        setClassroomMode('text');
    };

    const handleExit = () => {
        setSelectedCourse(null);
        setClassroomMode('none');
        dispatch({ type: 'CLEAR_LIVE_TRANSCRIPT' });
    };
    
    if (classroomMode === 'live' && selectedCourse) {
        return <LiveClassroomParticipant course={selectedCourse} onExit={handleExit} />;
    }
    if (classroomMode === 'text' && selectedCourse) {
        return <TextClassroomParticipant course={selectedCourse} onExit={handleExit} />;
    }
    if (selectedCourse) {
        return <LearningInterface
            course={selectedCourse}
            onExit={handleExit}
        />;
    }

    switch(activeTab) {
        case 'courses':
            return <StudentCourses onSelectCourse={handleSelectCourse} onJoinLiveSession={handleJoinLiveSession} onJoinTextSession={handleJoinTextSession} />;
        case 'examPrep':
             return <div className="p-4 sm:p-6 lg:p-8 animate-fade-in"><ExamPrepPanel onSelectCourse={handleSelectCourse} /></div>;
        case 'pathways':
            return <div className="p-4 sm:p-6 lg:p-8 animate-fade-in"><PathwaysPanel /></div>;
        case 'leaderboard':
            return <div className="p-4 sm:p-6 lg:p-8 animate-fade-in"><Leaderboard /></div>;
        case 'achievements':
            return <div className="p-4 sm:p-6 lg:p-8 animate-fade-in"><AchievementsPanel /></div>;
        default:
            return <StudentCourses onSelectCourse={handleSelectCourse} onJoinLiveSession={handleJoinLiveSession} onJoinTextSession={handleJoinTextSession} />;
    }
};

export default StudentPanel;