import React, { useState, useReducer, useEffect, useMemo } from 'react';
import { Role, User, Language, Action, StudentProgress, IssueStatus } from './types';
import { USERS, INITIAL_COURSES } from './constants';
import { t } from './i18n';
import { AppContext } from './context';
import type { State } from './context';
import LoginPage from './components/LoginPage';
import AuthenticatedApp from './AuthenticatedApp';

const getInitialProgress = (): StudentProgress => {
    const progress: StudentProgress = {};
    USERS.filter(u => u.role === Role.Student).forEach(student => {
        progress[student.id] = {
            gamification: { points: 0, level: 1 },
            courses: {},
            badges: new Set<string>(),
        };
        progress[student.id].courses['course-1'] = {
            completedTopics: new Set(['topic-1-1']),
            quizScores: {},
            doubts: [],
        }
        progress[student.id].gamification.points += 10;
    });
    return progress;
};

const initialState: State = {
    users: USERS,
    courses: INITIAL_COURSES,
    studentProgress: getInitialProgress(),
    language: Language.EN,
    systemSafetyInstruction: "Safety First: Maintain a positive, safe, and encouraging environment. Do not generate responses that are violent, hateful, sexually suggestive, or otherwise inappropriate for children. If a prompt asks for such content, politely refuse and redirect to a positive learning topic.",
    issueReports: [],
    liveTranscript: [],
    settings: {
        isDynamicWhiteboardEnabled: true,
        isGamificationEnabled: true,
        isLeaderboardEnabled: true,
        isPathwaysEnabled: true,
        isAIGenerationForTeachersEnabled: true,
        isVideoExportEnabled: true,
        isLiveVoiceClassroomEnabled: true,
        isTextClassroomEnabled: true,
        globalSystemInstruction: "You are a helpful and engaging AI educator. Your primary goal is to make learning fun and accessible.",
    },
};

function appReducer(state: State, action: Action): State {
  // ... (reducer logic remains unchanged)
  switch (action.type) {
    case 'ADD_COURSE':
      return { ...state, courses: [...state.courses, { ...action.payload, createdAt: Date.now() }] };
    case 'UPDATE_COURSE':
      return {
        ...state,
        courses: state.courses.map((c) => (c.id === action.payload.id ? action.payload : c)),
      };
    case 'DELETE_COURSE':
      return { ...state, courses: state.courses.filter((c) => c.id !== action.payload) };
    case 'ADD_USER': {
      const newUser = { ...action.payload, createdAt: Date.now() };
      const updatedUsers = [...state.users, newUser];
      
      if (newUser.role === Role.Student) {
        const updatedStudentProgress = {
          ...state.studentProgress,
          [newUser.id]: {
            gamification: { points: 0, level: 1 },
            courses: {},
            badges: new Set<string>(),
          },
        };
        return { ...state, users: updatedUsers, studentProgress: updatedStudentProgress };
      }

      return { ...state, users: updatedUsers };
    }
    case 'UPDATE_USER':
      return {
        ...state,
        users: state.users.map((u) => (u.id === action.payload.id ? action.payload : u)),
      };
    case 'DELETE_USER': {
      const { [action.payload]: deleted, ...remainingProgress } = state.studentProgress;
      return { 
          ...state, 
          users: state.users.filter((u) => u.id !== action.payload),
          studentProgress: remainingProgress,
      };
    }
    case 'COMPLETE_TOPIC': {
      const { studentId, courseId, topicId } = action.payload;
      const studentProgress = state.studentProgress[studentId];
      if (!studentProgress) return state;

      const courseProgress = studentProgress.courses[courseId];
      if (courseProgress?.completedTopics?.has(topicId)) {
        return state;
      }

      const newCompletedTopics = new Set(courseProgress?.completedTopics || []);
      newCompletedTopics.add(topicId);

      const newPoints = studentProgress.gamification.points + 10;
      const newLevel = Math.floor(newPoints / 50) + 1;

      const newBadges = new Set(studentProgress.badges);
      const course = state.courses.find(c => c.id === courseId);
      if (course && newCompletedTopics.size === course.topics.length) {
        const badge = `Course Completer: ${course.title}`;
        newBadges.add(badge);
      }

      return {
        ...state,
        studentProgress: {
          ...state.studentProgress,
          [studentId]: {
            ...studentProgress,
            gamification: {
              points: newPoints,
              level: newLevel,
            },
            courses: {
              ...studentProgress.courses,
              [courseId]: {
                ...courseProgress,
                completedTopics: newCompletedTopics,
              },
            },
            badges: newBadges,
          },
        },
      };
    }

    case 'SET_QUIZ_SCORE': {
      const { studentId, courseId, topicId, score } = action.payload;
      const studentProgress = state.studentProgress[studentId];
      const courseProgress = studentProgress?.courses[courseId];

      if (!studentProgress || !courseProgress) return state;

      const oldScore = courseProgress.quizScores[topicId] || 0;
      if (score <= oldScore) return state;

      let pointsEarned = 0;
      if (score === 100) {
          pointsEarned = 25;
      } else if (score >= 80) {
          pointsEarned = 20;
      } else if (score >= 60) {
          pointsEarned = 15;
      } else {
          pointsEarned = 5;
      }

      const newPoints = studentProgress.gamification.points + pointsEarned;
      const newLevel = Math.floor(newPoints / 50) + 1;

      const newBadges = new Set(studentProgress.badges);
      if (score === 100) {
        const course = state.courses.find(c => c.id === courseId);
        const topic = course?.topics.find(t => t.id === topicId);
        if (topic) {
          const badge = `Perfect Score: ${topic.title}`;
          newBadges.add(badge);
        }
      }

      return {
        ...state,
        studentProgress: {
          ...state.studentProgress,
          [studentId]: {
            ...studentProgress,
            gamification: {
              points: newPoints,
              level: newLevel,
            },
            courses: {
              ...studentProgress.courses,
              [courseId]: {
                ...courseProgress,
                quizScores: {
                  ...courseProgress.quizScores,
                  [topicId]: score,
                },
              },
            },
            badges: newBadges,
          },
        },
      };
    }
    
    case 'LOG_DOUBT': {
      const { studentId, courseId, topicId, question } = action.payload;
      const studentProgress = state.studentProgress[studentId];
      if (!studentProgress) return state;

      const courseProgress = studentProgress.courses[courseId] || { completedTopics: new Set(), quizScores: {}, doubts: [] };
      
      const newDoubt = {
        question,
        topicId,
        timestamp: Date.now(),
      };

      const newDoubts = [...courseProgress.doubts, newDoubt];

      return {
        ...state,
        studentProgress: {
          ...state.studentProgress,
          [studentId]: {
            ...studentProgress,
            courses: {
              ...studentProgress.courses,
              [courseId]: {
                ...courseProgress,
                doubts: newDoubts,
              },
            },
          },
        },
      };
    }

    case 'SET_HOMEWORK': {
        const { studentId, courseId, topicId, assignment } = action.payload;
        const studentProgress = state.studentProgress[studentId];
        if (!studentProgress) return state;

        const courseProgress = studentProgress.courses[courseId];
        if (!courseProgress) return state;

        return {
            ...state,
            studentProgress: {
                ...state.studentProgress,
                [studentId]: {
                    ...studentProgress,
                    courses: {
                        ...studentProgress.courses,
                        [courseId]: {
                            ...courseProgress,
                            practicalHomework: {
                                ...courseProgress.practicalHomework,
                                [topicId]: { assignment, isCompleted: false },
                            },
                        },
                    },
                },
            },
        };
    }

    case 'COMPLETE_HOMEWORK': {
        const { studentId, courseId, topicId } = action.payload;
        const studentProgress = state.studentProgress[studentId];
        const courseProgress = studentProgress?.courses[courseId];
        const homework = courseProgress?.practicalHomework?.[topicId];

        if (!studentProgress || !courseProgress || !homework || homework.isCompleted) return state;
        
        const newPoints = studentProgress.gamification.points + 15; // 15 points for homework
        const newLevel = Math.floor(newPoints / 50) + 1;
        const newBadges = new Set(studentProgress.badges);
        
        // Add a badge for the first homework completed
        if (!Array.from(Object.values(courseProgress.practicalHomework)).some(h => h.isCompleted)) {
            newBadges.add('Hands-On Learner');
        }

        return {
            ...state,
            studentProgress: {
                ...state.studentProgress,
                [studentId]: {
                    ...studentProgress,
                    gamification: {
                        points: newPoints,
                        level: newLevel,
                    },
                    courses: {
                        ...studentProgress.courses,
                        [courseId]: {
                            ...courseProgress,
                            practicalHomework: {
                                ...courseProgress.practicalHomework,
                                [topicId]: { ...homework, isCompleted: true },
                            },
                        },
                    },
                    badges: newBadges,
                },
            },
        };
    }

    case 'SET_LANGUAGE':
        return { ...state, language: action.payload };

    case 'SET_SAFETY_INSTRUCTION':
        return { ...state, systemSafetyInstruction: action.payload };
    
    case 'ADD_ISSUE_REPORT':
        const newReport = {
            ...action.payload,
            id: `issue-${Date.now()}`,
            timestamp: Date.now(),
            status: IssueStatus.Open,
        };
        return { ...state, issueReports: [...state.issueReports, newReport] };

    case 'UPDATE_ISSUE_STATUS':
        return {
            ...state,
            issueReports: state.issueReports.map(report =>
                report.id === action.payload.issueId
                    ? { ...report, status: action.payload.status }
                    : report
            ),
        };

    case 'ADD_COMPLETE_TRANSCRIPT_MESSAGE':
        return {
            ...state,
            liveTranscript: [...state.liveTranscript, action.payload],
        };

    case 'CLEAR_LIVE_TRANSCRIPT':
        return { ...state, liveTranscript: [] };
    
    case 'UPDATE_SETTINGS':
        return {
            ...state,
            settings: {
                ...state.settings,
                ...action.payload,
            },
        };

    default:
      return state;
  }
}

const App: React.FC = () => {
    const [state, dispatch] = useReducer(appReducer, initialState);
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        try {
            const savedUserId = window.localStorage.getItem('aiedu-current-user-id');
            if (savedUserId) {
                return USERS.find(u => u.id === savedUserId) || null;
            }
        } catch (e) {
            console.error("Failed to access localStorage:", e);
        }
        return null;
    });

    useEffect(() => {
        try {
            if (currentUser) {
                window.localStorage.setItem('aiedu-current-user-id', currentUser.id);
            } else {
                window.localStorage.removeItem('aiedu-current-user-id');
            }
        } catch (e) {
            console.error("Failed to access localStorage:", e);
        }
    }, [currentUser]);
    
    const contextValue = useMemo(() => ({
        state,
        dispatch,
        currentUser,
        setCurrentUser,
        language: state.language,
        t: (key: string, options?: { [key: string]: string | number }) => t(key, state.language, options),
    }), [state, currentUser, setCurrentUser]);
    
    return (
        <AppContext.Provider value={contextValue}>
            <>
                {currentUser ? <AuthenticatedApp /> : <LoginPage />}
                <div className="fixed bottom-2 right-3 text-xs text-gray-500 font-mono z-50">Obeo AI EduVerse</div>
            </>
        </AppContext.Provider>
    );
};

export default App;