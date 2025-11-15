import React, { useState } from 'react';
import { Language } from '../types';
import { SUPPORTED_LANGUAGES } from '../constants';
import * as geminiService from '../../services/geminiService';
import Spinner from './Spinner';
import { SparklesIcon, LanguageIcon } from './icons';
import { useAppContext } from '../context';

const LanguageToolsPanel: React.FC = () => {
    const { state, t } = useAppContext();
    const { systemSafetyInstruction } = state;

    const [inputText, setInputText] = useState('');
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

    return (
        <div className="animate-fade-in space-y-6">
            <h1 className="text-3xl font-bold text-white">{t('languageTools')}</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Input Panel */}
                <div className="glass-panel p-4 rounded-lg flex flex-col">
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
                <div className="glass-panel p-4 rounded-lg flex flex-col">
                    <label className="text-sm font-semibold text-purple-300 mb-2">{t('outputText')}</label>
                     <select
                        value={targetLang}
                        onChange={(e) => setTargetLang(e.target.value as Language)}
                        className="w-full form-input p-2 rounded-md text-white mb-2"
                        disabled={activeTask !== 'translate' && activeTask !== null}
                    >
                        {SUPPORTED_LANGUAGES.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                    </select>
                    <div className="w-full bg-black/20 p-3 rounded-md text-gray-200 flex-grow text-base whitespace-pre-wrap overflow-y-auto">
                        {isLoading && !outputText ? (
                           <div className="flex items-center justify-center h-full">
                             <div className="flex flex-col items-center gap-2">
                                <Spinner size="md" />
                                <span className="text-sm text-gray-400">{t('processing')}</span>
                              </div>
                           </div>
                        ) : (
                            outputText
                        )}
                         {error && <p className="text-red-400 text-sm">{error}</p>}
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="glass-panel p-4 rounded-lg">
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <button onClick={() => handleProcessText('translate')} disabled={isLoading} className="btn-primary p-3 rounded-lg font-semibold flex items-center justify-center space-x-2">
                        {isLoading && activeTask === 'translate' ? <Spinner size="sm" /> : <LanguageIcon className="h-5 w-5" />}
                        <span>{t('translate')}</span>
                    </button>
                    <button onClick={() => handleProcessText('correct')} disabled={isLoading} className="btn-primary p-3 rounded-lg font-semibold flex items-center justify-center space-x-2">
                         {isLoading && activeTask === 'correct' ? <Spinner size="sm" /> : <SparklesIcon className="h-5 w-5" />}
                        <span>{t('correctGrammar')}</span>
                    </button>
                    <button onClick={() => handleProcessText('summarize')} disabled={isLoading} className="btn-primary p-3 rounded-lg font-semibold flex items-center justify-center space-x-2">
                         {isLoading && activeTask === 'summarize' ? <Spinner size="sm" /> : <SparklesIcon className="h-5 w-5" />}
                        <span>{t('summarize')}</span>
                    </button>
                    <button onClick={() => handleProcessText('explain')} disabled={isLoading} className="btn-primary p-3 rounded-lg font-semibold flex items-center justify-center space-x-2">
                         {isLoading && activeTask === 'explain' ? <Spinner size="sm" /> : <SparklesIcon className="h-5 w-5" />}
                        <span>{t('explain')}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LanguageToolsPanel;