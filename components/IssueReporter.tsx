import React, { useState } from 'react';
import { useAppContext } from '../context';
import { IssueCategory } from '../types';
import Spinner from './Spinner';

interface IssueReporterProps {
    onClose: () => void;
}

const IssueReporter: React.FC<IssueReporterProps> = ({ onClose }) => {
    const { dispatch, t, currentUser } = useAppContext();
    const [category, setCategory] = useState<IssueCategory>(IssueCategory.TechnicalBug);
    const [description, setDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description.trim()) return;

        setIsSubmitting(true);
        
        // Simulate a short delay for better UX
        setTimeout(() => {
            dispatch({
                type: 'ADD_ISSUE_REPORT',
                payload: {
                    reporterId: currentUser.id,
                    category,
                    description,
                }
            });
            setIsSubmitting(false);
            setIsSubmitted(true);
        }, 500);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="glass-panel rounded-lg shadow-2xl w-full max-w-lg animate-fade-in-up">
                <div className="p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-white">{t('reportIssueTitle')}</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
                    </div>

                    {isSubmitted ? (
                        <div className="text-center py-12">
                            <h3 className="text-xl font-semibold text-green-400">{t('reportSubmitted')}</h3>
                            <button onClick={onClose} className="mt-4 btn-primary px-4 py-2 rounded-lg font-semibold">{t('close')}</button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="issue-category" className="block text-sm font-medium text-gray-300 mb-2">{t('issueCategoryLabel')}</label>
                                <select 
                                    id="issue-category"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value as IssueCategory)}
                                    className="w-full form-input p-3 rounded-md text-white"
                                >
                                    {Object.values(IssueCategory).map(cat => (
                                        <option key={cat} value={cat}>{t(cat)}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="issue-description" className="block text-sm font-medium text-gray-300 mb-2">{t('issueDescriptionLabel')}</label>
                                <textarea
                                    id="issue-description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder={t('issueDescriptionPlaceholder')}
                                    className="w-full form-input p-3 rounded-md text-white placeholder-gray-400 h-32 resize-y"
                                    required
                                />
                            </div>
                            <div className="flex justify-end space-x-3 pt-2">
                                <button type="button" onClick={onClose} className="bg-white/5 text-white px-4 py-2 rounded-lg font-semibold hover:bg-white/10 transition">{t('cancel')}</button>
                                <button 
                                    type="submit" 
                                    disabled={isSubmitting || !description.trim()}
                                    className="btn-primary px-4 py-2 rounded-lg font-semibold flex items-center justify-center w-28"
                                >
                                    {isSubmitting ? <Spinner size="sm" /> : t('submit')}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default IssueReporter;