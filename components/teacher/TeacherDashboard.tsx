import React, { useMemo } from 'react';
import { useAppContext } from '../../context';
import { User, Course, Role, Doubt } from '../../types';
import { UsersIcon, BookOpenIcon, CheckCircleIcon, FlagIcon } from '../icons';

const TeacherDashboard: React.FC = () => {
    const { state, t, currentUser } = useAppContext();
    const { users, courses, studentProgress } = state;

    const teacherCourses = useMemo(() => courses.filter(c => c.teacherId === currentUser.id), [courses, currentUser.id]);

    const teacherStudents = useMemo(() => {
        const studentIds = new Set<string>();
        teacherCourses.forEach(course => {
            Object.keys(studentProgress).forEach(studentId => {
                if (studentProgress[studentId].courses[course.id]) {
                    studentIds.add(studentId);
                }
            });
        });
        return Array.from(studentIds).map(id => users.find(u => u.id === id)).filter(Boolean) as User[];
    }, [teacherCourses, studentProgress, users]);

    const stats = useMemo(() => {
        let totalCompletion = 0;
        let completionCount = 0;
        let totalDoubts = 0;

        teacherStudents.forEach(student => {
            teacherCourses.forEach(course => {
                const progress = studentProgress[student.id]?.courses[course.id];
                if (progress) {
                    if (course.topics.length > 0) {
                        totalCompletion += (progress.completedTopics.size / course.topics.length) * 100;
                        completionCount++;
                    }
                    totalDoubts += progress.doubts.length;
                }
            });
        });

        const avgCompletionRate = completionCount > 0 ? Math.round(totalCompletion / completionCount) : 0;

        return {
            studentCount: teacherStudents.length,
            courseCount: teacherCourses.length,
            avgCompletionRate,
            totalDoubts,
        };
    }, [teacherStudents, teacherCourses, studentProgress]);

    const recentDoubts = useMemo(() => {
        const allDoubts: (Doubt & { studentName: string, courseTitle: string, topicTitle: string })[] = [];
        teacherStudents.forEach(student => {
            teacherCourses.forEach(course => {
                const progress = studentProgress[student.id]?.courses[course.id];
                if (progress?.doubts) {
                    progress.doubts.forEach(doubt => {
                        const topic = course.topics.find(t => t.id === doubt.topicId);
                        allDoubts.push({
                            ...doubt,
                            studentName: student.name,
                            courseTitle: course.title,
                            topicTitle: topic?.title || 'Unknown Topic',
                        });
                    });
                }
            });
        });
        return allDoubts.sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);
    }, [teacherStudents, teacherCourses, studentProgress]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-white">{t('teacherDashboard')}</h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-panel p-4 rounded-lg">
                    <h3 className="text-sm font-semibold text-indigo-400 flex items-center gap-2"><UsersIcon className="h-4 w-4"/>{t('totalStudents')}</h3>
                    <p className="text-3xl font-bold mt-2">{stats.studentCount}</p>
                </div>
                <div className="glass-panel p-4 rounded-lg">
                    <h3 className="text-sm font-semibold text-indigo-400 flex items-center gap-2"><BookOpenIcon className="h-4 w-4"/>{t('activeCourses')}</h3>
                    <p className="text-3xl font-bold mt-2">{stats.courseCount}</p>
                </div>
                <div className="glass-panel p-4 rounded-lg">
                    <h3 className="text-sm font-semibold text-indigo-400 flex items-center gap-2"><CheckCircleIcon className="h-4 w-4"/>{t('avgCompletionRate')}</h3>
                    <p className="text-3xl font-bold mt-2">{stats.avgCompletionRate}%</p>
                </div>
                <div className="glass-panel p-4 rounded-lg">
                    <h3 className="text-sm font-semibold text-indigo-400 flex items-center gap-2"><FlagIcon className="h-4 w-4"/>{t('doubtsToReview')}</h3>
                    <p className="text-3xl font-bold mt-2">{stats.totalDoubts}</p>
                </div>
            </div>
             <div className="glass-panel p-4 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-white">{t('recentStudentActivity')}</h3>
                {recentDoubts.length > 0 ? (
                    <ul className="space-y-3">
                        {recentDoubts.map((doubt, index) => (
                            <li key={index} className="flex items-start space-x-3 text-gray-300 pb-3 border-b border-gray-700/50 last:border-b-0">
                                <div className="flex-shrink-0 pt-1"><FlagIcon className="h-5 w-5 text-gray-400" /></div>
                                <div className="flex-grow">
                                    <p className="text-sm">
                                        <strong className="font-semibold text-white">{doubt.studentName}</strong> asked a question in <span className="text-indigo-300">"{doubt.topicTitle}"</span>:
                                    </p>
                                    <p className="text-sm italic text-gray-400 mt-1">"{doubt.question}"</p>
                                    <p className="text-xs text-gray-500 mt-1">{new Date(doubt.timestamp).toLocaleString()}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-center text-gray-500 py-8">{t('noDoubts')}</p>
                )}
            </div>
        </div>
    );
};

export default TeacherDashboard;
