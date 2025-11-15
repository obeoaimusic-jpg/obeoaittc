
import React from 'react';
import { useAppContext } from '../../context';
import { BadgeIcon } from '../icons';

const AchievementsPanel: React.FC = () => {
    const { state, currentUser, t } = useAppContext();
    const { studentProgress } = state;
    const currentStudentProgress = studentProgress[currentUser.id];
    const { gamification, badges } = currentStudentProgress;

    const badgesArray = Array.from(badges);

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">{t('myAchievements')}</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="glass-panel p-6 rounded-lg shadow-lg text-center">
                    <h3 className="text-lg font-semibold text-indigo-400">{t('currentLevel')}</h3>
                    <p className="text-5xl font-bold mt-2 text-white">{gamification.level}</p>
                </div>
                <div className="glass-panel p-6 rounded-lg shadow-lg text-center">
                    <h3 className="text-lg font-semibold text-indigo-400">{t('totalXP')}</h3>
                    <p className="text-5xl font-bold mt-2 text-white">{gamification.points}</p>
                </div>
            </div>

            <div className="glass-panel p-6 rounded-lg shadow-lg">
                <h3 className="text-2xl font-semibold text-white mb-6">{t('myBadges')}</h3>
                {badgesArray.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {badgesArray.map((badge, index) => (
                            <div key={index} className="content-card p-4 rounded-lg flex items-center space-x-4">
                                <BadgeIcon className="h-10 w-10 text-yellow-400 flex-shrink-0" />
                                <div>
                                    <p className="font-semibold text-white">{badge}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10">
                        <BadgeIcon className="mx-auto h-12 w-12 text-gray-500" />
                        <h4 className="mt-4 text-lg font-semibold text-gray-300">{t('noBadgesYet')}</h4>
                        <p className="mt-1 text-sm text-gray-500">{t('noBadges')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AchievementsPanel;
