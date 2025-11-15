import React from 'react';
import { Role, User } from '../types';
import { AdminIcon, TeacherIcon, StudentIcon, LogoIcon, ChevronRightIcon } from './icons';
import { useAppContext } from '../context';

const RoleIcon: React.FC<{ role: Role, className?: string }> = ({ role, className }) => {
  switch (role) {
    case Role.Admin:
      return <AdminIcon className={className} />;
    case Role.Teacher:
      return <TeacherIcon className={className} />;
    case Role.Student:
      return <StudentIcon className={className} />;
    default:
      return null;
  }
};

const UserButton: React.FC<{ user: User, onSelect: (user: User) => void }> = ({ user, onSelect }) => {
    return (
      <button
          onClick={() => onSelect(user)}
          className="group w-full flex items-center space-x-4 p-4 rounded-xl text-left transition-all duration-300 bg-white/5 hover:bg-white/10 hover:shadow-lg hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-950"
      >
          <div className="p-3 bg-black/20 rounded-full transition-colors duration-300 group-hover:bg-indigo-500">
              <RoleIcon role={user.role} className="h-7 w-7 flex-shrink-0 text-indigo-300 transition-colors duration-300 group-hover:text-white" />
          </div>
          <div className="flex-grow">
              <p className="font-bold text-lg text-white">{user.name}</p>
              <p className="text-sm text-gray-400">{user.email}</p>
          </div>
          <ChevronRightIcon className="h-6 w-6 text-gray-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
      </button>
    );
};

const LoginPage: React.FC = () => {
  const { state, setCurrentUser, t } = useAppContext();
  const { users } = state;
  
  if (!setCurrentUser) return null;

  const admins = users.filter(u => u.role === Role.Admin);
  const teachers = users.filter(u => u.role === Role.Teacher);
  const students = users.filter(u => u.role === Role.Student);

  return (
    <div className="min-h-full flex flex-col justify-center items-center p-4 animate-fade-in">
        <div className="w-full max-w-lg mx-auto">
            <div className="text-center mb-10">
                <LogoIcon className="h-16 w-16 text-indigo-400 mx-auto" />
                <h1 className="mt-4 text-3xl font-bold text-white">{t('welcomeTo')}</h1>
                <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">{t('aiEduVerse')}</h2>
            </div>
            
            <div className="glass-panel rounded-2xl shadow-2xl p-6 sm:p-8 space-y-8">
                <h3 className="text-lg font-semibold text-center text-gray-300">{t('selectProfileToLogin')}</h3>
                
                {admins.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-indigo-300 uppercase tracking-widest pb-2 border-b-2 border-gray-700">{t('admin')}</h4>
                    {admins.map(user => <UserButton key={user.id} user={user} onSelect={setCurrentUser} />)}
                  </div>
                )}

                {teachers.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-indigo-300 uppercase tracking-widest pb-2 border-b-2 border-gray-700">{t('teacher')}</h4>
                    {teachers.map(user => <UserButton key={user.id} user={user} onSelect={setCurrentUser} />)}
                  </div>
                )}
                
                {students.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-indigo-300 uppercase tracking-widest pb-2 border-b-2 border-gray-700">{t('student')}</h4>
                    {students.map(user => <UserButton key={user.id} user={user} onSelect={setCurrentUser} />)}
                  </div>
                )}
            </div>
        </div>
    </div>
  );
};

export default LoginPage;