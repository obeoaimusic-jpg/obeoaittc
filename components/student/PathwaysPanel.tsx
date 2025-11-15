import React, { useMemo, useState } from 'react';
import { useAppContext } from '../../context';
import { AgeGroup, Exam } from '../../types';
import { COMPETITIVE_EXAMS } from '../../constants';
import { ChevronRightIcon, AcademicCapIcon } from '../icons';

const ExamCard: React.FC<{ exam: Exam }> = ({ exam }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const { t } = useAppContext();

    return (
        <div className="content-card rounded-lg shadow-lg overflow-hidden">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full p-4 flex justify-between items-center text-left"
            >
                <div className="flex-1">
                    <h4 className="text-lg font-bold text-white">{exam.name} {exam.acronym && `(${exam.acronym})`}</h4>
                    <p className="text-indigo-300 text-xs mt-1">{exam.levels.map(l => t(l.toLowerCase())).join(', ')}</p>
                </div>
                <ChevronRightIcon className={`h-6 w-6 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </button>
            {isExpanded && (
                <div className="p-4 pt-0 animate-fade-in">
                    <div className="border-t border-gray-700/50 pt-4 space-y-3 text-sm">
                        <div>
                            <p className="font-semibold text-purple-300">{t('objective')}:</p>
                            <p className="text-gray-300">{exam.objective}</p>
                        </div>
                        <div>
                            <p className="font-semibold text-purple-300">{t('eligibility')}:</p>
                            <p className="text-gray-300">{exam.eligibility}</p>
                        </div>
                        <div>
                            <p className="font-semibold text-purple-300">{t('conductedBy')}:</p>
                            <p className="text-gray-300">{exam.conductedBy}</p>
                        </div>
                        <div>
                            <p className="font-semibold text-purple-300">{t('structure')}:</p>
                            <ul className="list-disc list-inside pl-2 text-gray-300">
                                {exam.structure.map((item, index) => <li key={index}>{item}</li>)}
                            </ul>
                        </div>
                        {exam.note && (
                            <div>
                                <p className="font-semibold text-yellow-400">{t('note')}:</p>
                                <p className="text-yellow-200">{exam.note}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};


const PathwaysPanel: React.FC = () => {
    const { state, t, currentUser } = useAppContext();
    const { courses, studentProgress } = state;

    const effectiveAgeGroup = useMemo(() => {
        const studentCourses = Object.keys(studentProgress[currentUser.id]?.courses || {});
        if (studentCourses.length === 0) return null;

        const ageGroupOrder = [
            AgeGroup.EarlyChildhood, AgeGroup.Primary, AgeGroup.MiddleSchool,
            AgeGroup.HighSchool, AgeGroup.Undergraduate, AgeGroup.Postgraduate,
        ];
        
        let maxIndex = -1;
        studentCourses.forEach(courseId => {
            const course = courses.find(c => c.id === courseId);
            if (course) {
                const index = ageGroupOrder.indexOf(course.ageGroup);
                if (index > maxIndex) maxIndex = index;
            }
        });
        return maxIndex > -1 ? ageGroupOrder[maxIndex] : null;
    }, [currentUser.id, courses, studentProgress]);

    const relevantExams = useMemo(() => {
        if (!effectiveAgeGroup) return [];
        return COMPETITIVE_EXAMS.filter(exam => exam.levels.includes(effectiveAgeGroup));
    }, [effectiveAgeGroup]);
    
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">{t('pathways')}</h1>
                <p className="text-gray-400 mt-2">{t('pathwaysDescription')}</p>
            </div>
            
            {relevantExams.length > 0 ? (
                 <div className="space-y-4">
                    {relevantExams.map(exam => <ExamCard key={exam.id} exam={exam} />)}
                </div>
            ) : (
                <div className="text-center py-12 glass-panel rounded-lg">
                    <AcademicCapIcon className="mx-auto h-12 w-12 text-gray-500" />
                    <h3 className="mt-2 text-lg text-gray-300">{t('noPathways')}</h3>
                </div>
            )}
        </div>
    );
};

export default PathwaysPanel;
