import React, { useRef, useEffect } from 'react';
import { useAppContext } from '../context';
import { UserCircleIcon } from './icons';

const LiveTranscript: React.FC = () => {
    const { state, t } = useAppContext();
    const { liveTranscript } = state;
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [liveTranscript]);

    return (
        <div className="flex-1 bg-gray-900/50 p-4 rounded-lg overflow-y-auto" ref={scrollRef}>
            <h3 className="text-lg font-semibold text-indigo-300 mb-4 sticky top-0 bg-gray-900/50 py-2">{t('liveTranscript')}</h3>
            <div className="space-y-4">
                {liveTranscript.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.isAI ? '' : 'flex-row-reverse'}`}>
                        {!msg.isAI && <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center flex-shrink-0"><UserCircleIcon className="h-6 w-6 text-white"/></div>}
                        <div className={`p-3 rounded-lg max-w-sm ${msg.isAI ? 'bg-gray-700' : 'bg-indigo-600'}`}>
                            <p className="text-sm font-bold text-white">{msg.userName}</p>
                            <p className="text-sm text-gray-200 mt-1">{msg.text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LiveTranscript;