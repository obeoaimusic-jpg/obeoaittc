import React, { useState, useMemo, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { User, Course, Role, IssueStatus, Doubt, StudentProgress, IssueReport, CourseType, Settings } from '../../types';
import { useAppContext } from '../../context';
import CourseCreator from '../teacher/CourseCreator';
import CourseEditor from '../teacher/CourseEditor';
import { PlusIcon, UsersIcon, TeacherIcon, StudentIcon, BookOpenIcon, FlagIcon, PencilIcon, ArrowPathIcon } from '../icons';
import { COMPETITIVE_EXAMS } from '../../constants';

type AdminView = 'dashboard' | 'userList' | 'viewStudentProgress' | 'courseList' | 'viewCourseProgress' | 'createCourse' | 'editCourse' | 'issues' | 'settings';
type ActivityItem = { type: 'user' | 'course' | 'issue'; data: User | Course | IssueReport; timestamp: number; };

const AdminDashboard = () => {
    const { state, t } = useAppContext();
    const { users, courses, studentProgress, issueReports } = state;

    const { teacherCount, studentCount, avgCompletionRate, totalDoubts } = useMemo(() => {
        let totalDoubts = 0;
        let totalCompletion = 0;
        let completionCount = 0;

        const students = users.filter(u => u.role === Role.Student);

        students.forEach(student => {
            const progress = studentProgress[student.id];
            if (!progress) return;
            
            Object.keys(progress.courses).forEach((courseId) => {
                const courseProgress = progress.courses[courseId];
                const course = courses.find(c => c.id === courseId);
                if (course && course.topics.length > 0) {
                    totalCompletion += (courseProgress.completedTopics.size / course.topics.length) * 100;
                    completionCount++;
                }
                totalDoubts += courseProgress.doubts.length;
            });
        });
        
        const teacherCount = users.filter(u => u.role === Role.Teacher).length;
        const studentCount = students.length;
        const avgCompletionRate = completionCount > 0 ? Math.round(totalCompletion / completionCount) : 0;

        return { teacherCount, studentCount, avgCompletionRate, totalDoubts };
    }, [users, courses, studentProgress]);

    const recentActivity = useMemo(() => {
        const activities: ActivityItem[] = [];
        users.forEach(u => activities.push({ type: 'user', data: u, timestamp: u.createdAt }));
        courses.forEach(c => activities.push({ type: 'course', data: c, timestamp: c.createdAt }));
        issueReports.forEach(i => activities.push({ type: 'issue', data: i, timestamp: i.timestamp }));
        
        return activities.sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);
    }, [users, courses, issueReports]);
    
    const ActivityIcon = ({ type }: { type: 'user' | 'course' | 'issue' }) => {
        const iconClass = "h-5 w-5 text-gray-400";
        if (type === 'user') return <UsersIcon className={iconClass} />;
        if (type === 'course') return <BookOpenIcon className={iconClass} />;
        if (type === 'issue') return <FlagIcon className={iconClass} />;
        return null;
    }

    const renderActivityText = (item: ActivityItem) => {
        if (item.type === 'user') {
            const user = item.data as User;
            const text = t('activityNewUser', { role: t(user.role.toLowerCase()), name: user.name });
            return <p className="text-sm" dangerouslySetInnerHTML={{ __html: text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>') }} />;
        }
        if (item.type === 'course') {
            const course = item.data as Course;
            const teacherName = users.find(u => u.id === course.teacherId)?.name || 'Unknown';
            const text = t('activityNewCourse', { title: course.title, teacherName });
            return <p className="text-sm" dangerouslySetInnerHTML={{ __html: text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>').replace(/\"(.*?)\"/g, '"<span class="text-indigo-300">$1</span>"') }} />;
        }
        if (item.type === 'issue') {
            const issue = item.data as IssueReport;
            const reporterName = users.find(u => u.id === issue.reporterId)?.name || 'A user';
            const text = t('activityNewIssue', { name: reporterName, category: t(issue.category) });
            return <p className="text-sm" dangerouslySetInnerHTML={{ __html: text.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>').replace(/\*(.*?)\*/g, '<em class="text-purple-300 not-italic">$1</em>') }} />;
        }
        return null;
    }


    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-panel p-4 rounded-lg"><h3 className="text-sm font-semibold text-indigo-400 flex items-center gap-2"><TeacherIcon className="h-4 w-4"/>{t('teachers')}</h3><p className="text-3xl font-bold mt-2">{teacherCount}</p></div>
                <div className="glass-panel p-4 rounded-lg"><h3 className="text-sm font-semibold text-indigo-400 flex items-center gap-2"><StudentIcon className="h-4 w-4"/>{t('students')}</h3><p className="text-3xl font-bold mt-2">{studentCount}</p></div>
                <div className="glass-panel p-4 rounded-lg"><h3 className="text-sm font-semibold text-indigo-400">{t('avgCompletionRate')}</h3><p className="text-3xl font-bold mt-2">{avgCompletionRate}%</p></div>
                <div className="glass-panel p-4 rounded-lg"><h3 className="text-sm font-semibold text-indigo-400">{t('totalDoubtsRaised')}</h3><p className="text-3xl font-bold mt-2">{totalDoubts}</p></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="glass-panel p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4 text-white">{t('platformUsage')}</h3>
                    <div style={{ width: '100%', height: 250 }}>
                        <ResponsiveContainer>
                            <LineChart data={[] /* analyticsData */}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(75, 85, 99, 0.4)" />
                                <XAxis dataKey="name" stroke="#A0AEC0" tick={{ fontSize: 12 }} />
                                <YAxis stroke="#A0AEC0" tick={{ fontSize: 12 }} />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(3, 7, 18, 0.8)', border: '1px solid rgba(55, 65, 81, 0.6)' }} />
                                <Legend wrapperStyle={{fontSize: "12px"}} />
                                <Line type="monotone" dataKey="users" name="Users" stroke="#818CF8" strokeWidth={2} activeDot={{ r: 6 }} />
                                <Line type="monotone" dataKey="courses" name="Courses" stroke="#34D399" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                 <div className="glass-panel p-4 rounded-lg">
                    <h3 className="text-lg font-semibold mb-4 text-white">{t('recentActivity')}</h3>
                    <ul className="space-y-3">
                        {recentActivity.map(item => (
                            <li key={item.timestamp + item.type} className="flex items-start space-x-3 text-gray-300 pb-3 border-b border-gray-700/50 last:border-b-0">
                                <div className="flex-shrink-0 pt-1"><ActivityIcon type={item.type} /></div>
                                <div className="flex-grow">{renderActivityText(item)} <p className="text-xs text-gray-500 mt-0.5">{new Date(item.timestamp).toLocaleString()}</p></div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

const UserManagement = ({ onViewProgress }: { onViewProgress: (student: User) => void }) => {
    const { state, dispatch, t, currentUser } = useAppContext();
    const [newUserName, setNewUserName] = useState('');
    const [newUserEmail, setNewUserEmail] = useState('');
    const [newUserRole, setNewUserRole] = useState<Role>(Role.Student);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const handleAddUser = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUserName || !newUserEmail) return;
        dispatch({ type: 'ADD_USER', payload: { id: `user-${Date.now()}`, name: newUserName, email: newUserEmail, role: newUserRole, createdAt: Date.now() } });
        setNewUserName('');
        setNewUserEmail('');
    };

    const handleEditUser = (user: User) => {
        setEditingUser(user);
        setIsEditModalOpen(true);
    };

    const handleUpdateUser = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;
        dispatch({ type: 'UPDATE_USER', payload: editingUser });
        setIsEditModalOpen(false);
        setEditingUser(null);
    };

    return (
        <div className="space-y-6">
            <div className="glass-panel p-4 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-white">{t('createNewUser')}</h3>
                <form onSubmit={handleAddUser} className="space-y-3">
                    <input type="text" placeholder={t('fullName')} value={newUserName} onChange={e => setNewUserName(e.target.value)} className="w-full form-input p-3 rounded-md" />
                    <input type="email" placeholder={t('email')} value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} className="w-full form-input p-3 rounded-md" />
                    <select value={newUserRole} onChange={e => setNewUserRole(e.target.value as Role)} className="w-full form-input p-3 rounded-md">
                        <option value={Role.Student}>{t('student')}</option>
                        <option value={Role.Teacher}>{t('teacher')}</option>
                        <option value={Role.Admin}>{t('admin')}</option>
                    </select>
                    <button type="submit" className="w-full btn-primary p-3 rounded-lg font-semibold">{t('addUser')}</button>
                </form>
            </div>
            <ul className="space-y-3">
                {state.users.map(user => (
                    <li key={user.id} className="content-card p-3 rounded-lg flex items-center justify-between">
                        <div><p className="font-semibold">{user.name} <span className="text-xs bg-indigo-500 text-white px-2 py-0.5 rounded-full ml-2">{t(user.role.toLowerCase())}</span></p><p className="text-sm text-gray-400">{user.email}</p></div>
                        <div className="flex items-center space-x-2">
                            {user.role === Role.Student && <button onClick={() => onViewProgress(user)} className="text-indigo-400 hover:text-indigo-300 font-semibold text-sm">{t('viewProgress')}</button>}
                            <button onClick={() => handleEditUser(user)} disabled={user.id === currentUser.id} className="text-yellow-400 hover:text-yellow-300 disabled:text-gray-500 disabled:cursor-not-allowed font-semibold text-sm flex items-center gap-1"><PencilIcon className="h-4 w-4"/>{t('edit')}</button>
                            <button onClick={() => dispatch({ type: 'DELETE_USER', payload: user.id })} disabled={user.id === currentUser.id} className="text-red-400 hover:text-red-300 disabled:text-gray-500 disabled:cursor-not-allowed font-semibold text-sm">{t('remove')}</button>
                        </div>
                    </li>
                ))}
            </ul>
             {isEditModalOpen && editingUser && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                    <div className="glass-panel rounded-lg shadow-2xl w-full max-w-md animate-fade-in-up">
                        <form onSubmit={handleUpdateUser} className="p-6 space-y-4">
                             <h3 className="text-xl font-semibold mb-4 text-white">{t('editUser')}</h3>
                             <input type="text" value={editingUser.name} onChange={e => setEditingUser({...editingUser, name: e.target.value})} className="w-full form-input p-3 rounded-md" />
                             <input type="email" value={editingUser.email} onChange={e => setEditingUser({...editingUser, email: e.target.value})} className="w-full form-input p-3 rounded-md" />
                             <select value={editingUser.role} onChange={e => setEditingUser({...editingUser, role: e.target.value as Role})} className="w-full form-input p-3 rounded-md">
                                <option value={Role.Student}>{t('student')}</option>
                                <option value={Role.Teacher}>{t('teacher')}</option>
                                <option value={Role.Admin}>{t('admin')}</option>
                             </select>
                             <div className="flex justify-end space-x-3 pt-2">
                                <button type="button" onClick={() => setIsEditModalOpen(false)} className="bg-white/5 text-white px-4 py-2 rounded-lg font-semibold hover:bg-white/10 transition">{t('cancel')}</button>
                                <button type="submit" className="btn-primary px-4 py-2 rounded-lg font-semibold">{t('saveChanges')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const StudentProgressView = ({ student }: { student: User }) => {
    const { state, t } = useAppContext();
    const progress = state.studentProgress[student.id];

    if (!progress) {
        return null;
    }

    return (
        <div className="space-y-6">
            <div className="glass-panel p-4 rounded-lg"><h3 className="text-lg font-semibold text-white">{t('gamificationStats')}</h3><div className="flex justify-around mt-2"><div className="text-center"><p className="text-indigo-400 text-sm">{t('level', {level: ''})}</p><p className="text-3xl font-bold">{progress.gamification.level}</p></div><div className="text-center"><p className="text-indigo-400 text-sm">{t('points')}</p><p className="text-3xl font-bold">{progress.gamification.points}</p></div></div></div>
            <div className="space-y-3">
                {state.courses.map(course => {
                    const courseProgress = progress.courses[course.id];
                    if (!courseProgress) return null;

                    const completion = Math.round((courseProgress.completedTopics.size / course.topics.length) * 100);
                    const scores = Object.values(courseProgress.quizScores) as number[];
                    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 'N/A';

                    return (<div key={course.id} className="content-card p-4 rounded-lg">
                        <h4 className="font-semibold text-white">{course.title}</h4>
                        <div className="flex justify-between items-center mt-2 text-sm">
                            <p>{t('completion')}: <span className="font-bold">{completion}%</span></p>
                            <p>{t('avgQuizScore')}: <span className="font-bold">{avgScore}{typeof avgScore === 'number' ? '%' : null}</span></p>
                        </div>
                    </div>);
                })}
            </div>
        </div>
    );
}

const CourseManagement = ({ onEditCourse, onViewProgress, onCreateCourse }: { onEditCourse: (course: Course) => void, onViewProgress: (course: Course) => void, onCreateCourse: () => void }) => {
    const { state, dispatch, t } = useAppContext();
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [assigningCourse, setAssigningCourse] = useState<Course | null>(null);
    const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
    const teachers = useMemo(() => state.users.filter(u => u.role === Role.Teacher), [state.users]);
    const teacherMap = useMemo(() => new Map(state.users.map(u => [u.id, u.name])), [state.users]);
    const examMap = useMemo(() => new Map(COMPETITIVE_EXAMS.map(e => [e.id, e.acronym || e.name])), []);


    const handleOpenAssignModal = (course: Course) => {
        setAssigningCourse(course);
        setSelectedTeacherId(course.teacherId);
        setIsAssignModalOpen(true);
    };

    const handleAssignTeacher = (e: React.FormEvent) => {
        e.preventDefault();
        if (!assigningCourse || !selectedTeacherId) return;
        dispatch({ type: 'UPDATE_COURSE', payload: { ...assigningCourse, teacherId: selectedTeacherId } });
        setIsAssignModalOpen(false);
        setAssigningCourse(null);
    };

    return (
        <div>
             <button onClick={onCreateCourse} className="w-full flex items-center justify-center space-x-2 btn-primary p-3 rounded-lg font-semibold mb-6">
                <PlusIcon className="h-5 w-5" />
                <span>{t('createNewCourseAdmin')}</span>
            </button>
            <ul className="space-y-3">
                {state.courses.map(course => {
                    const exam = course.examId ? examMap.get(course.examId) : null;
                    return (
                        <li key={course.id} className="content-card p-3 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="flex-grow">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="font-semibold">{course.title}</p>
                                    {course.courseType === CourseType.ExamPrep && (
                                        <span className="text-xs bg-purple-600 text-white px-2 py-0.5 rounded-full whitespace-nowrap">
                                            For: {exam || t('examPrep')}
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-gray-400">{course.subject} - {t('courseTeacher', { name: teacherMap.get(course.teacherId) || 'N/A' })}</p>
                            </div>
                            <div className="flex items-center space-x-2 text-sm font-semibold flex-shrink-0">
                                <button onClick={() => onViewProgress(course)} className="text-green-400 hover:text-green-300">{t('viewProgress')}</button>
                                <button onClick={() => handleOpenAssignModal(course)} className="text-purple-400 hover:text-purple-300 flex items-center gap-1"><ArrowPathIcon className="h-4 w-4"/>{t('assignTeacher')}</button>
                                <button onClick={() => onEditCourse(course)} className="text-yellow-400 hover:text-yellow-300 flex items-center gap-1"><PencilIcon className="h-4 w-4"/>{t('edit')}</button>
                                <button onClick={() => {if (window.confirm(t('deleteCourseConfirmation', { courseTitle: course.title }))) {dispatch({ type: 'DELETE_COURSE', payload: course.id });}}} className="text-red-400 hover:text-red-300">{t('delete')}</button>
                            </div>
                        </li>
                    );
                })}
            </ul>
            {isAssignModalOpen && assigningCourse && (
                 <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                    <div className="glass-panel rounded-lg shadow-2xl w-full max-w-md animate-fade-in-up">
                        <form onSubmit={handleAssignTeacher} className="p-6 space-y-4">
                             <h3 className="text-xl font-semibold mb-4 text-white">{t('reassignTeacher')}</h3>
                             <p className="text-gray-300">Assigning teacher for: <span className="font-bold text-indigo-300">{assigningCourse.title}</span></p>
                             <select value={selectedTeacherId} onChange={e => setSelectedTeacherId(e.target.value)} className="w-full form-input p-3 rounded-md">
                                <option value="" disabled>{t('selectTeacher')}</option>
                                {teachers.map(teacher => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
                             </select>
                             <div className="flex justify-end space-x-3 pt-2">
                                <button type="button" onClick={() => setIsAssignModalOpen(false)} className="bg-white/5 text-white px-4 py-2 rounded-lg font-semibold hover:bg-white/10 transition">{t('cancel')}</button>
                                <button type="submit" className="btn-primary px-4 py-2 rounded-lg font-semibold">{t('saveChanges')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const CourseProgressView = ({ course }: { course: Course }) => {
    const { state, t } = useAppContext();
    const { users, studentProgress } = state;

    const enrolledStudents = users.filter(u => u.role === Role.Student && studentProgress[u.id]?.courses[course.id]);

    const commonDoubts = useMemo(() => {
        const allDoubts: Doubt[] = enrolledStudents.flatMap(student => studentProgress[student.id]?.courses[course.id]?.doubts || []);
        if (allDoubts.length === 0) return [];
        const doubtFrequencies = allDoubts.reduce((acc, doubt) => { acc[doubt.question] = (acc[doubt.question] || 0) + 1; return acc; }, {} as { [key: string]: number });
        return Object.entries(doubtFrequencies).map(([question, count]) => ({ question, count })).sort((a, b) => b.count - a.count).slice(0, 5);
    }, [enrolledStudents, studentProgress, course.id]);

    return (
        <div className="space-y-6">
            <div className="space-y-3">{enrolledStudents.map(student => {
                const progress = studentProgress[student.id];
                if (!progress) return null;
                const courseProgress = progress.courses[course.id];
                if (!courseProgress) return null;
                const completion = Math.round((courseProgress.completedTopics.size / course.topics.length) * 100);
                const scores = Object.values(courseProgress.quizScores) as number[];
                const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 'N/A';
                return (<div key={student.id} className="content-card p-4 rounded-lg">
                    <h4 className="font-semibold text-white">{student.name}</h4>
                    <div className="flex justify-between items-center mt-2 text-sm"><p>{t('completion')}: <span className="font-bold">{completion}%</span></p><p>{t('avgQuizScore')}: <span className="font-bold">{avgScore}{typeof avgScore === 'number' ? '%' : null}</span></p></div>
                </div>)
            })}</div>
             <div>
                <h3 className="text-xl font-semibold text-white mb-4">{t('mostCommonDoubts')}</h3>
                {commonDoubts && commonDoubts.length > 0 ? (
                    <ul className="space-y-3">{commonDoubts.map((doubt, index) => (<li key={index} className="content-card p-3 rounded-lg"><p className="text-gray-200">"{doubt.question}"</p><p className="text-right text-sm text-indigo-400 font-semibold mt-1">{t('frequency', { count: doubt.count })}</p></li>))}</ul>
                ) : (<p className="text-gray-500 mt-4">{t('noDoubts')}</p>)}
            </div>
        </div>
    );
};


const IssueManagement = () => {
    const { state, dispatch, t } = useAppContext();
    const findReporterName = (reporterId: string) => state.users.find(u => u.id === reporterId)?.name || 'Unknown User';
    const statusColors: { [key in IssueStatus]: string } = {[IssueStatus.Open]: 'bg-blue-500/20 text-blue-300 border-blue-500/30',[IssueStatus.InProgress]: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',[IssueStatus.Resolved]: 'bg-green-500/20 text-green-300 border-green-500/30'};

    return (
        <div className="space-y-4">
            {state.issueReports.length === 0 ? (<div className="text-center py-12 glass-panel rounded-lg"><h3 className="text-lg text-gray-300">{t('noIssues')}</h3></div>) : (state.issueReports.sort((a,b) => b.timestamp - a.timestamp).map(report => (
                    <div key={report.id} className="content-card p-4 rounded-lg">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-3">
                            <div><p className="text-sm text-gray-400">{t('reportedBy')}: <span className="font-semibold text-gray-200">{findReporterName(report.reporterId)}</span></p><p className="text-xs text-gray-500">{new Date(report.timestamp).toLocaleString()}</p></div>
                            <div className={`mt-2 sm:mt-0 text-xs font-semibold px-2 py-1 rounded-full border ${statusColors[report.status]}`}>{t(report.status)}</div>
                        </div>
                        <div className="mb-3"><p className="text-sm text-indigo-300 font-semibold">{t(report.category)}</p><p className="text-gray-200 mt-1 whitespace-pre-wrap">{report.description}</p></div>
                        <div><label htmlFor={`status-${report.id}`} className="sr-only">{t('changeStatus')}</label><select id={`status-${report.id}`} value={report.status} onChange={(e) => dispatch({ type: 'UPDATE_ISSUE_STATUS', payload: { issueId: report.id, status: e.target.value as IssueStatus }})} className="form-input text-sm rounded-md p-2 w-full sm:w-auto">{Object.values(IssueStatus).map(status => (<option key={status} value={status} className="bg-gray-800">{t(status)}</option>))}</select></div>
                    </div>
            )))}
        </div>
    );
};

const AdminSettings = () => {
    const { state, dispatch, t } = useAppContext();
    const [settings, setSettings] = useState(state.settings);
    const [safetyInstruction, setSafetyInstruction] = useState(state.systemSafetyInstruction);

    useEffect(() => {
        setSettings(state.settings);
        setSafetyInstruction(state.systemSafetyInstruction);
    }, [state.settings, state.systemSafetyInstruction]);

    const handleToggle = (key: keyof Omit<Settings, 'globalSystemInstruction'>) => {
        setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleUpdate = () => {
        dispatch({ type: 'UPDATE_SETTINGS', payload: settings });
        dispatch({ type: 'SET_SAFETY_INSTRUCTION', payload: safetyInstruction });
        alert('Settings updated!');
    };
    
    const Toggle = ({ label, enabled, onToggle }: { label: string, enabled: boolean, onToggle: () => void}) => (
        <div className="flex items-center justify-between py-2">
            <label className="text-sm font-medium text-gray-300">{label}</label>
            <button
                type="button"
                onClick={onToggle}
                className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${enabled ? 'bg-indigo-600' : 'bg-gray-600'}`}
            >
                <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="glass-panel p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-white">{t('featureControls')}</h3>
                <div className="space-y-2 divide-y divide-gray-700/50">
                    <Toggle label={t('enableGamification')} enabled={settings.isGamificationEnabled} onToggle={() => handleToggle('isGamificationEnabled')} />
                    <Toggle label={t('enableLeaderboard')} enabled={settings.isLeaderboardEnabled} onToggle={() => handleToggle('isLeaderboardEnabled')} />
                    <Toggle label={t('enablePathways')} enabled={settings.isPathwaysEnabled} onToggle={() => handleToggle('isPathwaysEnabled')} />
                </div>
            </div>
            
             <div className="glass-panel p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-white">{t('aiAndContent')}</h3>
                <div className="space-y-4">
                    <div className="space-y-2 divide-y divide-gray-700/50">
                        <Toggle label={t('enableAITeacherTools')} enabled={settings.isAIGenerationForTeachersEnabled} onToggle={() => handleToggle('isAIGenerationForTeachersEnabled')} />
                        <Toggle label={t('enableVideoExport')} enabled={settings.isVideoExportEnabled} onToggle={() => handleToggle('isVideoExportEnabled')} />
                        <Toggle label={t('enableDynamicContent')} enabled={settings.isDynamicWhiteboardEnabled} onToggle={() => handleToggle('isDynamicWhiteboardEnabled')} />
                    </div>
                     <div>
                        <label htmlFor="global-instruction" className="block text-sm font-medium text-gray-300 my-2">{t('globalSystemInstructionLabel')}</label>
                        <textarea id="global-instruction" value={settings.globalSystemInstruction} onChange={e => setSettings(prev => ({...prev, globalSystemInstruction: e.target.value}))} className="w-full form-input p-3 rounded-md h-24" />
                    </div>
                    <div>
                        <label htmlFor="safety-instruction" className="block text-sm font-medium text-gray-300 my-2">{t('systemSafetyInstructionLabel')}</label>
                        <textarea id="safety-instruction" value={safetyInstruction} onChange={e => setSafetyInstruction(e.target.value)} className="w-full form-input p-3 rounded-md h-24" />
                    </div>
                </div>
            </div>

            <div className="glass-panel p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-white">{t('classroomSettings')}</h3>
                <div className="space-y-2 divide-y divide-gray-700/50">
                    <Toggle label={t('enableLiveVoice')} enabled={settings.isLiveVoiceClassroomEnabled} onToggle={() => handleToggle('isLiveVoiceClassroomEnabled')} />
                    <Toggle label={t('enableTextChat')} enabled={settings.isTextClassroomEnabled} onToggle={() => handleToggle('isTextClassroomEnabled')} />
                </div>
            </div>

            <button onClick={handleUpdate} className="w-full btn-primary p-3 rounded-lg font-semibold">{t('updateSettings')}</button>
        </div>
    );
};


const AdminPanel: React.FC<{ activeTab: string }> = ({ activeTab }) => {
    const { t } = useAppContext();
    const [view, setView] = useState<AdminView>('dashboard');
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [selectedStudent, setSelectedStudent] = useState<User | null>(null);

    useEffect(() => {
        switch(activeTab) {
            case 'dashboard': setView('dashboard'); break;
            case 'users': setView('userList'); break;
            case 'courses': setView('courseList'); break;
            case 'issues': setView('issues'); break;
            case 'settings': setView('settings'); break;
            default: setView('dashboard');
        }
        setSelectedCourse(null);
        setSelectedStudent(null);
    }, [activeTab]);

    const handleBack = () => {
        if (view === 'viewStudentProgress') setView('userList');
        if (['viewCourseProgress', 'createCourse', 'editCourse'].includes(view)) setView('courseList');
    };

    const getTitle = () => {
        if (view === 'viewStudentProgress' && selectedStudent) return t('studentProgressFor', { studentName: selectedStudent.name });
        if (view === 'viewCourseProgress' && selectedCourse) return t('courseMonitoringFor', { courseTitle: selectedCourse.title });
        if (view === 'createCourse') return t('createCourseWithAI');
        if (view === 'editCourse') return t('editCourse');
        
        return {
            'dashboard': t('adminDashboard'), 'userList': t('manageUsers'), 'courseList': t('manageCourses'),
            'issues': t('manageIssues'), 'settings': t('securityControls'),
        }[view] || t('adminDashboard');
    };

    const renderContent = () => {
        switch(view) {
            case 'dashboard': return <AdminDashboard />;
            case 'userList': return <UserManagement onViewProgress={(s) => { setSelectedStudent(s); setView('viewStudentProgress'); }} />;
            case 'viewStudentProgress': return selectedStudent ? <StudentProgressView student={selectedStudent} /> : null;
            case 'courseList': return <CourseManagement onEditCourse={(c) => { setSelectedCourse(c); setView('editCourse'); }} onViewProgress={(c) => { setSelectedCourse(c); setView('viewCourseProgress'); }} onCreateCourse={() => setView('createCourse')} />;
            case 'viewCourseProgress': return selectedCourse ? <CourseProgressView course={selectedCourse} /> : null;
            case 'createCourse': return <CourseCreator onBack={handleBack} />;
            case 'editCourse': return selectedCourse ? <CourseEditor course={selectedCourse} onBack={handleBack} /> : null;
            case 'issues': return <IssueManagement />;
            case 'settings': return <AdminSettings />;
            default: return <AdminDashboard />;
        }
    }

    const showBackButton = ['viewStudentProgress', 'viewCourseProgress', 'createCourse', 'editCourse'].includes(view);
    
    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 animate-fade-in">
            <div className="flex items-center gap-4">
                {showBackButton && <button onClick={handleBack} className="text-sm font-semibold text-gray-300 hover:text-white">&larr; {view === 'viewStudentProgress' ? t('backToUserList') : t('backToCourseList')}</button>}
                <h1 className="text-3xl font-bold text-white">{getTitle()}</h1>
            </div>
            {renderContent()}
        </div>
    );
};

export default AdminPanel;