import React, { createContext, useContext } from 'react';
import { User, Course, StudentProgress, Language, Action, IssueReport, LiveTranscriptMessage, Settings } from './types';

// State and Action types are defined here to be shared via context
export interface State {
  users: User[];
  courses: Course[];
  studentProgress: StudentProgress;
  language: Language;
  systemSafetyInstruction: string;
  issueReports: IssueReport[];
  liveTranscript: LiveTranscriptMessage[];
  settings: Settings;
}

// The AppContextType interface defines the shape of the context value
export interface AppContextType {
    state: State;
    dispatch: React.Dispatch<Action>;
    currentUser: User | null;
    setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
    language: Language;
    t: (key: string, options?: { [key: string]: string | number }) => string;
}

// The context is created and exported
export const AppContext = createContext<AppContextType | null>(null);

// The custom hook to consume the context is exported from here
export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppContextProvider');
    }
    return context;
};