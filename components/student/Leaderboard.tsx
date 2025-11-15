import React, { useMemo } from 'react';
import { useAppContext } from '../../context';
import { Role } from '../../types';

const Leaderboard: React.FC = () => {
    const { state, t } = useAppContext();
    const { users, studentProgress } = state;

    const leaderboardData = useMemo(() => {
        return users
            .filter(user => user.role === Role.Student)
            .map(student => ({
                id: student.id,
                name: student.name,
                xp: studentProgress[student.id]?.gamification.points || 0,
            }))
            .sort((a, b) => b.xp - a.xp);
    }, [users, studentProgress]);

    const getMedal = (rank: number) => {
        if (rank === 0) return '🥇';
        if (rank === 1) return '🥈';
        if (rank === 2) return '🥉';
        return <span className="font-mono text-gray-500">{rank + 1}</span>;
    }

    return (
        <div className="glass-panel rounded-lg shadow-lg p-6">
            <h3 className="text-2xl font-semibold mb-6 text-white">{t('leaderboard')}</h3>
            <ul className="space-y-3">
                {leaderboardData.map((student, index) => (
                    <li key={student.id} className="flex items-center justify-between bg-white/5 p-3 rounded-md">
                        <div className="flex items-center space-x-3">
                            <span className="text-lg w-6 text-center">{getMedal(index)}</span>
                            <span className="font-semibold text-gray-200">{student.name}</span>
                        </div>
                        <span className="font-bold text-indigo-300">{t('xp', { points: student.xp })}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Leaderboard;