import React, { useState } from 'react';
import { Language } from '../types';
import { SUPPORTED_LANGUAGES } from '../constants';
import * as geminiService from '../services/geminiService';
import Spinner from './Spinner';
import { SparklesIcon, LanguageIcon } from './icons';
import { useAppContext } from '../context';

interface LanguageToolsModalProps {
    initialText: string;
    onApply: (newText: string) => void;
    onClose: () => void;
    title: string;
}

const LanguageToolsModal: React.FC<LanguageToolsModalProps> = ({ initialText, onApply, onClose, title }) => {
    const { state, t } = useAppContext();
    const { systemSafetyInstruction } = state;

    const [inputText, setInputText] = useState(initialText);
    const [outputText, setOutputText] = useState('');
    const [sourceLang, setSourceLang] = useState<Language>(Language.EN);
    const [targetLang, setTargetLang] = useState<Language>(Language.HI);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeTask, setActiveTask] = useState<'translate' | 'correct' | 'summarize' | 'explain' | null>(null);

    const handleProcessText = async (task: 'translate' | 'correct' | 'summarize' | 'explain') => {
        if (!inputText.trim()) return;
        setError(null);
        setIsLoading(true);
        setActiveTask(task);
        setOutputText('');

        try {
            const result = await geminiService.processTextWithAI(
                inputText,
                task,
                sourceLang,
                systemSafetyInstruction,
                task === 'translate' ? targetLang : undefined
            );
            setOutputText(result);
        } catch (err) {
            console.error(err);
            setError(t('textToolError'));
        } finally {
            setIsLoading(false);
            setActiveTask(null);
        }
    };

    const handleApplyChanges = () => {
        if (outputText.trim()) {
            onApply(outputText);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="glass-panel rounded-lg shadow-2xl w-full max-w-4xl h-[90vh] max-h-[700px] animate-fade-in-up flex flex-col">
                <header className="p-4 border-b border-gray-700/50 flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold text-white">{t('languageTools')} - {title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
                </header>

                <main className="p-4 flex-grow overflow-y-auto grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Input Panel */}
                    <div className="bg-black/20 p-4 rounded-lg flex flex-col">
                        <label className="text-sm font-semibold text-indigo-300 mb-2">{t('inputText')}</label>
                        <select
                            value={sourceLang}
                            onChange={(e) => setSourceLang(e.target.value as Language)}
                            className="w-full form-input p-2 rounded-md text-white mb-2"
                        >
                            {SUPPORTED_LANGUAGES.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                        </select>
                        <textarea
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder={t('typeOrPasteText')}
                            className="w-full form-input p-3 rounded-md text-white placeholder-gray-400 flex-grow resize-none text-base"
                        />
                    </div>

                    {/* Output Panel */}
                    <div className="bg-black/20 p-4 rounded-lg flex flex-col">
                        <label className="text-sm font-semibold text-purple-300 mb-2">{t('outputText')}</label>
                        <select
                            value={targetLang}
                            onChange={(e) => setTargetLang(e.target.value as Language)}
                            className="w-full form-input p-2 rounded-md text-white mb-2"
                        >
                            {SUPPORTED_LANGUAGES.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                        </select>
                        <div className="w-full bg-gray-900/50 p-3 rounded-md text-gray-200 flex-grow text-base whitespace-pre-wrap overflow-y-auto">
                           {isLoading ? (
                               <div className="flex items-center justify-center h-full"><Spinner size="md" /></div>
                           ) : (
                               outputText || <span className="text-gray-500">{t('outputWillAppearHere')}</span>
                           )}
                           {error && <p className="text-red-400 text-sm">{error}</p>}
                        </div>
                    </div>
                </main>

                <footer className="p-4 border-t border-gray-700/50 flex-shrink-0 space-y-3">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {/* Action Buttons */}
                        <button onClick={() => handleProcessText('translate')} disabled={isLoading} className="btn-primary p-2 rounded-lg font-semibold flex items-center justify-center space-x-2 text-sm">
                            {isLoading && activeTask === 'translate' ? <Spinner size="sm" /> : <LanguageIcon className="h-4 w-4" />}
                            <span>{t('translate')}</span>
                        </button>
                        <button onClick={() => handleProcessText('correct')} disabled={isLoading} className="btn-primary p-2 rounded-lg font-semibold flex items-center justify-center space-x-2 text-sm">
                            {isLoading && activeTask === 'correct' ? <Spinner size="sm" /> : <SparklesIcon className="h-4 w-4" />}
                            <span>{t('correctGrammar')}</span>
                        </button>
                        <button onClick={() => handleProcessText('summarize')} disabled={isLoading} className="btn-primary p-2 rounded-lg font-semibold flex items-center justify-center space-x-2 text-sm">
                            {isLoading && activeTask === 'summarize' ? <Spinner size="sm" /> : <SparklesIcon className="h-4 w-4" />}
                            <span>{t('summarize')}</span>
                        </button>
                        <button onClick={() => handleProcessText('explain')} disabled={isLoading} className="btn-primary p-2 rounded-lg font-semibold flex items-center justify-center space-x-2 text-sm">
                            {isLoading && activeTask === 'explain' ? <Spinner size="sm" /> : <SparklesIcon className="h-4 w-4" />}
                            <span>{t('explain')}</span>
                        </button>
                    </div>
                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="bg-white/5 text-white px-4 py-2 rounded-lg font-semibold hover:bg-white/10 transition">{t('cancel')}</button>
                        <button 
                            type="button" 
                            onClick={handleApplyChanges}
                            disabled={!outputText.trim()}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-500 transition disabled:bg-green-600/50 disabled:cursor-not-allowed"
                        >
                            {t('applyChanges')}
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default LanguageToolsModal;