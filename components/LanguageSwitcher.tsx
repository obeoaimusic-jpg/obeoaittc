import React from 'react';
import { useAppContext } from '../context';
import { SUPPORTED_LANGUAGES } from '../constants';
import { Language } from '../types';

const LanguageSwitcher: React.FC = () => {
    const { language, dispatch } = useAppContext();

    const setLanguage = (lang: Language) => {
        dispatch({ type: 'SET_LANGUAGE', payload: lang });
    };

    return (
        <div>
            <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="w-full form-input text-white text-base rounded-lg p-3 appearance-none"
            >
                {SUPPORTED_LANGUAGES.map(lang => (
                    <option key={lang.code} value={lang.code} className="bg-gray-800">
                        {lang.name}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default LanguageSwitcher;