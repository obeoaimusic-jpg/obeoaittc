import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Role } from './types';
import AdminPanel from './components/admin/AdminPanel';
import TeacherPanel from './components/teacher/TeacherPanel';
import StudentPanel from './components/student/StudentPanel';
import { LogoIcon, FlagIcon, HomeIcon, ChartBarIcon, UsersIcon, CogIcon, AcademicCapIcon, BookOpenIcon, UserCircleIcon, LogoutIcon, BadgeIcon, LanguageIcon, PathwaysIcon, ClipboardDocumentListIcon } from './components/icons';
import { t } from './i18n';
import { useAppContext } from './context';
import IssueReporter from './components/IssueReporter';
import LanguageSwitcher from './components/LanguageSwitcher';
import RoleSwitcher from './components/RoleSwitcher';
import LanguageToolsPanel from './components/LanguageToolsPanel';

const ProfilePage = () => {
  const { currentUser, t } = useAppContext();
  
  if (!currentUser) return null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-white">{t('profileAndSettings')}</h1>
      
      <div className="glass-panel p-6 rounded-lg shadow-lg">
        <div className="flex items-center space-x-4">
            <UserCircleIcon className="h-16 w-16 text-gray-400" />
            <div>
                <h2 className="text-2xl font-bold text-white">{currentUser.name}</h2>
                <p className="text-indigo-300">{currentUser.email}</p>
                <span className="mt-2 inline-block text-xs bg-indigo-500 text-white px-2 py-0.5 rounded-full">{t(currentUser.role.toLowerCase())}</span>
            </div>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-700/50">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{t('userId')}</p>
          <p className="text-base text-gray-200 font-mono mt-1">{currentUser.id}</p>
        </div>
      </div>

       <div className="glass-panel p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-semibold mb-4 text-white">{t('languageSettings')}</h2>
        <LanguageSwitcher />
      </div>

      <div className="glass-panel p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-semibold mb-4 text-white">{t('switchAccount')}</h2>
        <RoleSwitcher />
      </div>

    </div>
  )
};

const getIcon = (tab: string) => {
    const iconClass = "h-6 w-6";
    switch (tab) {
        case 'courses': return <BookOpenIcon className={iconClass} />;
        case 'pathways': return <PathwaysIcon className={iconClass} />;
        case 'examPrep': return <AcademicCapIcon className={iconClass} />;
        case 'leaderboard': return <ChartBarIcon className={iconClass} />;
        case 'achievements': return <BadgeIcon className={iconClass} />;
        case 'profile': return <UserCircleIcon className={iconClass} />;
        case 'monitoring': return <ClipboardDocumentListIcon className={iconClass} />;
        case 'dashboard': return <HomeIcon className={iconClass} />;
        case 'users': return <UsersIcon className={iconClass} />;
        case 'issues': return <FlagIcon className={iconClass} />;
        case 'settings': return <CogIcon className={iconClass} />;
        case 'languageTools': return <LanguageIcon className={iconClass} />;
        default: return null;
    }
}

const SideNavBar: React.FC<{tabs: string[], activeTab: string, setActiveTab: (tab:string) => void, handleLogout: () => void}> = ({tabs, activeTab, setActiveTab, handleLogout}) => {
    const { currentUser, t } = useAppContext();
    if (!currentUser) return null;

    return (
        <nav className="hidden md:flex flex-col w-64 flex-shrink-0 bg-gray-950/50 border-r border-gray-700/50 p-4">
            <div className="flex items-center space-x-3 mb-8">
                 <LogoIcon className="h-10 w-10 text-indigo-400" />
                 <h1 className="text-2xl font-bold tracking-tight text-white">{t('aiEduVerse')}</h1>
            </div>
            <div className="flex-1 space-y-2">
                {tabs.map(tab => (
                    <button 
                        key={tab} 
                        onClick={() => setActiveTab(tab)}
                        className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 text-left relative ${activeTab === tab ? 'text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                    >
                        {activeTab === tab && <div className="absolute inset-0 bg-indigo-600 rounded-lg opacity-30"></div>}
                        {getIcon(tab)}
                        <span className="font-semibold">{t(tab)}</span>
                    </button>
                ))}
            </div>
            <div className="flex-shrink-0 border-t border-gray-700/50 pt-4">
                 <div className="flex items-center space-x-3 mb-4">
                    <UserCircleIcon className="h-10 w-10 text-gray-400" />
                    <div>
                        <p className="text-sm font-semibold text-white">{currentUser.name}</p>
                        <p className="text-xs text-gray-400">{t(currentUser.role.toLowerCase())}</p>
                    </div>
                </div>
                <button 
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 p-3 rounded-lg transition-colors duration-200 text-left text-gray-400 hover:bg-red-500/20 hover:text-red-400"
                >
                    <LogoutIcon className="h-6 w-6" />
                    <span className="font-semibold">{t('logout')}</span>
                </button>
            </div>
        </nav>
    );
};


const BottomNavBar: React.FC<{tabs: string[], activeTab: string, setActiveTab: (tab:string) => void}> = ({tabs, activeTab, setActiveTab}) => {
    const { t } = useAppContext();
    return (
    <nav className="flex-shrink-0 bg-gray-950/80 backdrop-blur-sm border-t border-gray-700/50 md:hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-around h-16">
            {tabs.map(tab => (
                <button 
                    key={tab} 
                    onClick={() => setActiveTab(tab)}
                    className={`flex flex-col items-center justify-center w-full pt-1 transition-colors duration-200 relative ${activeTab === tab ? 'text-indigo-400' : 'text-gray-400 hover:text-indigo-400'}`}
                >
                    {getIcon(tab)}
                    <span className="text-xs mt-1">{t(tab)}</span>
                     {activeTab === tab && <div className="absolute bottom-0 w-8 h-1 bg-indigo-400 rounded-full"></div>}
                </button>
            ))}
        </div>
    </nav>
)};

const AuthenticatedApp: React.FC = () => {
  const { currentUser, t, setCurrentUser, state } = useAppContext();
  const { settings } = state;
  const [isReportingModalOpen, setIsReportingModalOpen] = useState(false);
  
  const studentTabs = useMemo(() => {
    const tabs = ['courses', 'examPrep'];
    if (settings.isPathwaysEnabled) tabs.push('pathways');
    tabs.push('languageTools');
    if (settings.isLeaderboardEnabled) tabs.push('leaderboard');
    if (settings.isGamificationEnabled) tabs.push('achievements');
    tabs.push('profile');
    return tabs;
  }, [settings]);

  const teacherTabs = useMemo(() => ['dashboard', 'courses', 'monitoring', 'languageTools', 'profile'], []);
  const adminTabs = useMemo(() => ['dashboard', 'users', 'courses', 'issues', 'settings'], []);

  const getTabs = useCallback(() => {
    if (!currentUser) return [];
    switch (currentUser.role) {
      case Role.Admin: return adminTabs;
      case Role.Teacher: return teacherTabs;
      case Role.Student: return studentTabs;
      default: return [];
    }
  }, [currentUser, adminTabs, teacherTabs, studentTabs]);

  const [activeTab, setActiveTab] = useState(getTabs()[0]);

  useEffect(() => {
    const tabs = getTabs();
    if (tabs.length > 0 && !tabs.includes(activeTab)) {
      setActiveTab(tabs[0]);
    }
  }, [currentUser, getTabs, activeTab]);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
  }, [setCurrentUser]);

  const renderPanel = () => {
    if (!currentUser) return null;
    switch (currentUser.role) {
      case Role.Admin:
        return <AdminPanel activeTab={activeTab} />;
      case Role.Teacher:
        return <TeacherPanel activeTab={activeTab} />;
      case Role.Student:
        return <StudentPanel activeTab={activeTab} />;
      default:
        return <div className="text-center p-8">Select a role to begin.</div>;
    }
  };
  
  const renderPage = () => {
    if (activeTab === 'profile') {
      return <ProfilePage />;
    }
    if (activeTab === 'languageTools') {
        return <div className="p-4 sm:p-6 lg:p-8"><LanguageToolsPanel /></div>
    }
    return renderPanel();
  }
  
  if (!currentUser) {
    return null;
  }

  return (
    <div className="flex h-screen bg-transparent text-white antialiased">
      <SideNavBar tabs={getTabs()} activeTab={activeTab} setActiveTab={setActiveTab} handleLogout={handleLogout} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-gray-950/50 backdrop-blur-sm shadow-lg flex-shrink-0 md:hidden z-10">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center space-x-3">
                <LogoIcon className="h-8 w-8 text-indigo-400" />
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">{t('aiEduVerse')}</h1>
                </div>
                <div className="flex items-center space-x-2">
                    <button onClick={handleLogout} aria-label={t('logout')} className="p-2 text-gray-400 hover:text-white">
                        <LogoutIcon className="h-6 w-6" />
                    </button>
                </div>
            </div>
            </div>
        </header>
        
        <main className="flex-grow page-content">
            {renderPage()}
        </main>

        <BottomNavBar tabs={getTabs()} activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {isReportingModalOpen && <IssueReporter onClose={() => setIsReportingModalOpen(false)} />}
      <button 
        onClick={() => setIsReportingModalOpen(true)}
        className="fixed bottom-20 md:bottom-8 right-4 z-40 bg-gradient-to-br from-yellow-400 to-orange-500 text-white rounded-full p-4 shadow-lg hover:from-yellow-500 hover:to-orange-600 transition-all transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 focus:ring-offset-gray-950"
        aria-label={t('reportIssue')}
      >
        <FlagIcon className="h-6 w-6" />
      </button>
    </div>
  );
};

export default AuthenticatedApp;