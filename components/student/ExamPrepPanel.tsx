import React, { useMemo, useState } from 'react';
import { useAppContext } from '../../context';
import { AgeGroup, Course, CourseType } from '../../types';
import { AcademicCapIcon, ChevronRightIcon } from '../icons';
import { COMPETITIVE_EXAMS } from '../../constants';

interface ExamPrepPanelProps {
    onSelectCourse: (course: Course) => void;
}

const ExamPrepPanel: React.FC<ExamPrepPanelProps> = ({ onSelectCourse }) => {
    const { state, t, currentUser } = useAppContext();
    const { courses, studentProgress } = state;
    const [expandedExam, setExpandedExam] = useState<string | null>(null);

    const effectiveAgeGroup = useMemo(() => {
        const studentCourses = Object.keys(studentProgress[currentUser.id]?.courses || {});
        if (studentCourses.length === 0) {
            // Default to a reasonable level if student has no courses
            return AgeGroup.HighSchool;
        }

        const ageGroupOrder = [
            AgeGroup.EarlyChildhood, AgeGroup.Primary, AgeGroup.MiddleSchool,
            AgeGroup.HighSchool, AgeGroup.Undergraduate, AgeGroup.Postgraduate,
        ];
        
        let maxIndex = -1;
        courses.forEach(course => {
            if (studentCourses.includes(course.id)) {
                 const index = ageGroupOrder.indexOf(course.ageGroup);
                 if (index > maxIndex) maxIndex = index;
            }
        });

        // Default if something goes wrong, but should find a level.
        return maxIndex > -1 ? ageGroupOrder[maxIndex] : AgeGroup.HighSchool;
    }, [currentUser.id, courses, studentProgress]);

    const relevantExams = useMemo(() => {
        const examIdsInCourses = new Set(courses.filter(c => c.courseType === CourseType.ExamPrep).map(c => c.examId));
        return COMPETITIVE_EXAMS.filter(exam => 
            exam.levels.includes(effectiveAgeGroup) && examIdsInCourses.has(exam.id)
        );
    }, [courses, effectiveAgeGroup]);

    const coursesByExamId = useMemo(() => {
        const mapping = new Map<string, Course[]>();
        courses.forEach(course => {
            if (course.courseType === CourseType.ExamPrep && course.examId) {
                if (!mapping.has(course.examId)) {
                    mapping.set(course.examId, []);
                }
                mapping.get(course.examId)?.push(course);
            }
        });
        return mapping;
    }, [courses]);
    
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">{t('examPrep')}</h1>
                <p className="text-gray-400 mt-2">{t('examPrepDescription')}</p>
            </div>
            
            {relevantExams.length > 0 ? (
                <div className="space-y-4">
                    {relevantExams.map(exam => {
                        const prepCourses = coursesByExamId.get(exam.id) || [];
                        const isExpanded = expandedExam === exam.id;
                        return (
                             <div key={exam.id} className="content-card rounded-lg shadow-lg overflow-hidden">
                                <button
                                    onClick={() => setExpandedExam(isExpanded ? null : exam.id)}
                                    className="w-full p-4 flex justify-between items-center text-left"
                                >
                                    <div className="flex-1">
                                        <h4 className="text-lg font-bold text-white">{exam.name} {exam.acronym && `(${exam.acronym})`}</h4>
                                        <p className="text-indigo-300 text-xs mt-1">{prepCourses.length} {prepCourses.length === 1 ? 'course' : 'courses'} available</p>
                                    </div>
                                    <ChevronRightIcon className={`h-6 w-6 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                                </button>
                                {isExpanded && (
                                    <div className="p-4 pt-0 animate-fade-in">
                                        <div className="border-t border-gray-700/50 pt-4 space-y-3">
                                            {prepCourses.length > 0 ? prepCourses.map(course => (
                                                <div key={course.id} className="bg-black/20 p-3 rounded-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                    <div className="flex-grow">
                                                        <h5 className="font-semibold text-white">{course.title}</h5>
                                                        <p className="text-xs text-gray-400 mt-1">{course.topics.length} topics</p>
                                                    </div>
                                                    <button
                                                        onClick={() => onSelectCourse(course)}
                                                        className="btn-primary px-4 py-2 rounded-lg font-semibold text-sm w-full sm:w-auto flex-shrink-0"
                                                    >
                                                        Start Preparing
                                                    </button>
                                                </div>
                                            )) : (
                                                <p className="text-sm text-gray-500 text-center py-4">{t('noCoursesForExam')}</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            ) : (
                <div className="text-center py-12 glass-panel rounded-lg">
                    <AcademicCapIcon className="mx-auto h-12 w-12 text-gray-500" />
                    <h3 className="mt-2 text-lg text-gray-300">{t('noExamPrepCourses')}</h3>
                </div>
            )}
        </div>
    );
};

export default ExamPrepPanel;