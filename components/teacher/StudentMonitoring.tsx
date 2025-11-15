import React, { useState, useMemo } from 'react';
import { Course, User, Doubt, Topic } from '../../types';
import { useAppContext } from '../../context';
import { CheckCircleIcon } from '../icons';

interface StudentMonitoringProps {
    courses: Course[];
    students: User[];
}

const StudentDetailView: React.FC<{ student: User, courses: Course[], onBack: () => void }> = ({ student, courses, onBack }) => {
    const { state, t } = useAppContext();
    const { studentProgress } = state;
    const [expandedCourse, setExpandedCourse] = useState<string | null>(null);

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="text-sm font-semibold text-gray-300 hover:text-white">&larr; {t('backToStudentList')}</button>
                <h1 className="text-2xl font-bold text-white">{t('detailedProgressFor', { studentName: student.name })}</h1>
            </div>

            {courses.map(course => {
                const progress = studentProgress[student.id]?.courses[course.id];
                if (!progress) return null;

                const completedTopics = progress.completedTopics?.size || 0;
                const totalTopics = course.topics.length;
                const completionPercentage = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;
                
                const quizScores = Object.values(progress.quizScores || {}) as number[];
                const averageQuizScore = quizScores.length > 0 ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length) : null;
                
                const homeworks = progress.practicalHomework || {};
                const completedHomeworks = (Object.values(homeworks) as { isCompleted: boolean }[]).filter(h => h.isCompleted).length;
                const totalHomeworks = course.topics.filter(t => t.practicalWorkIntensity !== 'None').length;


                return (
                    <div key={course.id} className="content-card p-4 rounded-lg">
                        <h3 className="text-lg font-bold text-white">{course.title}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-3 text-center">
                            <div>
                                <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">{t('completion')}</p>
                                <p className="text-2xl font-bold mt-1">{Math.round(completionPercentage)}%</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">{t('avgQuizScore')}</p>
                                <p className="text-2xl font-bold mt-1">{averageQuizScore !== null ? `${averageQuizScore}%` : 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">{t('homeworkStatus')}</p>
                                <p className="text-2xl font-bold mt-1">{completedHomeworks}/{totalHomeworks}</p>
                            </div>
                        </div>
                        <div className="mt-4">
                            <button onClick={() => setExpandedCourse(expandedCourse === course.id ? null : course.id)} className="text-sm font-semibold text-indigo-300 hover:underline">
                                {expandedCourse === course.id ? t('hideDetails') : t('showDetails')}
                            </button>
                            {expandedCourse === course.id && (
                                <div className="mt-3 space-y-2 border-t border-gray-700/50 pt-3">
                                    {course.topics.map(topic => {
                                        const isCompleted = progress.completedTopics.has(topic.id);
                                        const quizScore = progress.quizScores[topic.id];
                                        const homework = progress.practicalHomework?.[topic.id];
                                        const doubts = progress.doubts.filter(d => d.topicId === topic.id);
                                        
                                        return (
                                            <div key={topic.id} className="bg-black/20 p-3 rounded-md">
                                                <div className="flex items-center justify-between">
                                                    <p className="flex items-center gap-2 text-sm font-semibold text-gray-200">
                                                        {isCompleted && <CheckCircleIcon className="h-4 w-4 text-green-400" />}
                                                        {topic.title}
                                                    </p>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2 mt-2 text-xs text-gray-400 pl-6">
                                                    <p>{t('quizScore')}: <span className="font-semibold text-gray-200">{quizScore !== undefined ? `${quizScore}%` : t('notTaken')}</span></p>
                                                    <p>{t('homeworkStatus')}: <span className="font-semibold text-gray-200">{topic.practicalWorkIntensity === 'None' ? t('noHomework') : homework?.isCompleted ? t('completed') : t('pending')}</span></p>
                                                </div>
                                                {doubts.length > 0 && (
                                                    <div className="mt-2 pl-6">
                                                        <p className="text-xs font-bold text-gray-400">{t('questions')}:</p>
                                                        <ul className="list-disc list-inside text-xs text-gray-300 mt-1">
                                                          {doubts.map((d, i) => <li key={i}>{d.question}</li>)}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const StudentMonitoring: React.FC<StudentMonitoringProps> = ({ courses, students: allStudents }) => {
    const { state, t, currentUser } = useAppContext();
    const { studentProgress } = state;
    const [selectedStudent, setSelectedStudent] = useState<User | null>(null);

    const teacherStudents = useMemo(() => {
        const studentIds = new Set<string>();
        courses.forEach(course => {
            Object.keys(studentProgress).forEach(studentId => {
                if (studentProgress[studentId].courses[course.id]) {
                    studentIds.add(studentId);
                }
            });
        });
        return Array.from(studentIds).map(id => allStudents.find(u => u.id === id)).filter(Boolean) as User[];
    }, [courses, allStudents, studentProgress]);

    if (selectedStudent) {
        return <StudentDetailView student={selectedStudent} courses={courses} onBack={() => setSelectedStudent(null)} />;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-white">{t('myStudents')}</h1>
            
            {teacherStudents.length > 0 ? (
                <div className="space-y-3">
                    {teacherStudents.map(student => (
                        <div key={student.id} className="content-card p-3 rounded-lg flex items-center justify-between">
                            <div>
                                <p className="font-semibold text-white">{student.name}</p>
                                <p className="text-sm text-gray-400">{student.email}</p>
                            </div>
                            <button 
                                onClick={() => setSelectedStudent(student)}
                                className="btn-primary px-4 py-2 rounded-lg text-sm"
                            >
                                {t('viewDetails')}
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                 <p className="text-center text-gray-500 py-12 glass-panel rounded-lg">{t('noStudentsEnrolled')}</p>
            )}
        </div>
    );
};

export default StudentMonitoring;