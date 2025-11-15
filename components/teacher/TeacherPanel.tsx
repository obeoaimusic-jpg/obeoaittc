import React, { useState, useMemo } from 'react';
import { Course, CourseType, Role } from '../../types';
import CourseCreator from './CourseCreator';
import CourseEditor from './CourseEditor';
import StudentMonitoring from './StudentMonitoring';
import { SparklesIcon, PlusIcon, LiveIcon, ChatBubbleLeftRightIcon } from '../icons';
import { useAppContext } from '../../context';
import LiveClassroomHost from './LiveClassroomHost';
import TextClassroomHost from './TextClassroomHost';
import TeacherDashboard from './TeacherDashboard';
import { COMPETITIVE_EXAMS } from '../../constants';

interface TeacherPanelProps {
    activeTab: string;
}

interface TeacherCoursesProps {
  onEdit: (course: Course) => void;
  onCreateCourse: () => void;
  onStartLiveSession: (course: Course) => void;
  onStartTextSession: (course: Course) => void;
}

const TeacherCourses: React.FC<TeacherCoursesProps> = ({ onEdit, onCreateCourse, onStartLiveSession, onStartTextSession }) => {
  const { state, t, currentUser, dispatch } = useAppContext();
  const { settings } = state;
  const teacherCourses = useMemo(
    () => state.courses.filter((c) => c.teacherId === currentUser.id),
    [state.courses, currentUser.id]
  );
  const examMap = useMemo(() => new Map(COMPETITIVE_EXAMS.map(e => [e.id, e.acronym || e.name])), []);

  const handleDelete = (courseId: string, courseTitle: string) => {
    if (window.confirm(t('deleteCourseConfirmation', { courseTitle }))) {
      dispatch({ type: 'DELETE_COURSE', payload: courseId });
    }
  };
  
  return (
    <div className="space-y-4">
      {teacherCourses.length > 0 ? (
        teacherCourses.map((course) => {
          const exam = course.examId ? examMap.get(course.examId) : null;
          return (
            <div key={course.id} className="content-card rounded-lg shadow-lg p-4 flex flex-col">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-white">{course.title}</h3>
                  {course.courseType === CourseType.ExamPrep && (
                      <span className="text-xs bg-purple-600 text-white px-2 py-0.5 rounded-full whitespace-nowrap">
                        For: {exam || t('examPrep')}
                      </span>
                  )}
                </div>
                <p className="text-indigo-300 text-xs mt-1">{course.subject} - {course.grade} - {course.difficulty} - {course.language}</p>
                <p className="text-gray-400 mt-2 text-sm">{course.topics.length} topics</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                  {settings.isLiveVoiceClassroomEnabled && (
                    <button onClick={() => onStartLiveSession(course)} className="flex items-center justify-center space-x-2 bg-indigo-600/80 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-600 transition w-full text-sm">
                        <LiveIcon className="h-5 w-5" /><span>{t('liveClassroom')}</span>
                    </button>
                  )}
                  {settings.isTextClassroomEnabled && (
                    <button onClick={() => onStartTextSession(course)} className="flex items-center justify-center space-x-2 bg-purple-600/80 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-600 transition w-full text-sm">
                        <ChatBubbleLeftRightIcon className="h-5 w-5" /><span>{t('textClassroom')}</span>
                    </button>
                  )}
                  <button onClick={() => onEdit(course)} className="bg-white/5 text-white px-4 py-2 rounded-lg font-semibold hover:bg-white/10 transition w-full text-sm col-span-1">{t('edit')}</button>
                  <button onClick={() => handleDelete(course.id, course.title)} className="bg-red-600/80 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition w-full text-sm col-span-1">{t('delete')}</button>
              </div>
            </div>
          );
        })
      ) : (
        <div className="text-center py-12 glass-panel rounded-lg">
          <SparklesIcon className="mx-auto h-12 w-12 text-indigo-400" />
          <h3 className="text-xl text-white mt-4 font-semibold">{t('noCourses')}</h3>
          <p className="text-gray-400 mt-2 text-sm">{t('getStarted')}</p>
          {settings.isAIGenerationForTeachersEnabled && (
            <button onClick={onCreateCourse} className="mt-6 btn-primary px-6 py-3 rounded-lg font-semibold flex items-center justify-center mx-auto space-x-2">
                <PlusIcon className="h-5 w-5" />
                <span>{t('getStartedCTA')}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const TeacherPanel: React.FC<TeacherPanelProps> = ({ activeTab }) => {
  const [view, setView] = useState<'list' | 'create' | 'edit' | 'live' | 'text'>('list');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const { state, t, currentUser, dispatch } = useAppContext();
  const { users, courses, settings } = state;

  const teacherCourses = useMemo(() => courses.filter((c) => c.teacherId === currentUser.id), [courses, currentUser.id]);
  const students = useMemo(() => users.filter(u => u.role === Role.Student), [users]);

  const handleEdit = (course: Course) => {
    setSelectedCourse(course);
    setView('edit');
  };

  const handleStartLiveSession = (course: Course) => {
    setSelectedCourse(course);
    setView('live');
  };

  const handleStartTextSession = (course: Course) => {
      setSelectedCourse(course);
      setView('text');
  };

  const handleBackToList = () => {
    setSelectedCourse(null);
    setView('list');
    dispatch({ type: 'CLEAR_LIVE_TRANSCRIPT' });
  };

  if (view === 'create') {
    return <div className="p-4 md:p-6"><CourseCreator onBack={handleBackToList} /></div>;
  }
  if (view === 'edit' && selectedCourse) {
    return <div className="p-4 md:p-6"><CourseEditor course={selectedCourse} onBack={handleBackToList} /></div>;
  }
  if (view === 'live' && selectedCourse) {
      return <div className="p-4 md:p-6"><LiveClassroomHost course={selectedCourse} onEndSession={handleBackToList} /></div>;
  }
  if (view === 'text' && selectedCourse) {
      return <div className="p-4 md:p-6"><TextClassroomHost course={selectedCourse} onEndSession={handleBackToList} /></div>;
  }

  if (activeTab === 'dashboard') {
    return (
      <div className="p-4 md:p-6 animate-fade-in">
        <TeacherDashboard />
      </div>
    );
  }

  if (activeTab === 'monitoring') {
    return (
      <div className="p-4 md:p-6 animate-fade-in">
        <StudentMonitoring courses={teacherCourses} students={students} />
      </div>
    );
  }

  // Default to Courses tab
  return (
    <div className="p-4 md:p-6 relative animate-fade-in">
      <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white">{t('myCourses')}</h1>
          {teacherCourses.length > 0 && settings.isAIGenerationForTeachersEnabled && (
             <button
                onClick={() => setView('create')}
                className="hidden md:flex items-center space-x-2 btn-primary px-4 py-2 rounded-lg font-semibold"
                aria-label={t('createNewCourse')}
              >
                <PlusIcon className="h-5 w-5" />
                <span>{t('createNewCourseHeader')}</span>
              </button>
          )}
      </div>
      <TeacherCourses 
        onEdit={handleEdit} 
        onCreateCourse={() => setView('create')}
        onStartLiveSession={handleStartLiveSession}
        onStartTextSession={handleStartTextSession}
      />
      {settings.isAIGenerationForTeachersEnabled && (
        <button
            onClick={() => setView('create')}
            className="md:hidden fixed bottom-20 md:bottom-8 right-4 z-40 btn-primary rounded-full p-4 shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-950"
            aria-label={t('createNewCourse')}
        >
            <PlusIcon className="h-6 w-6" />
        </button>
      )}
    </div>
  );
};

export default TeacherPanel;