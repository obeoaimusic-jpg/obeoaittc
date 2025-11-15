import React from 'react';
import { Role } from '../types';
import { AdminIcon, TeacherIcon, StudentIcon, CheckCircleIcon } from './icons';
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

const RoleSwitcher: React.FC = () => {
  const { state, currentUser, setCurrentUser } = useAppContext();
  const { users } = state;
  
  return (
    <div className="space-y-3">
      {users.map((user) => (
        <button
          key={user.id}
          onClick={() => setCurrentUser(user)}
          className={`w-full flex items-center space-x-4 p-4 rounded-lg text-left transition-all duration-200
            ${currentUser.id === user.id
              ? 'bg-indigo-600 text-white shadow-lg ring-2 ring-indigo-400'
              : 'bg-gray-700/50 text-gray-200 hover:bg-gray-700'
            }`}
        >
          <RoleIcon role={user.role} className="h-8 w-8 flex-shrink-0" />
          <div className="flex-grow">
            <p className="font-bold text-lg">{user.name}</p>
            <p className={`text-sm ${currentUser.id === user.id ? 'text-indigo-200' : 'text-gray-400'}`}>{user.role}</p>
          </div>
          {currentUser.id === user.id && (
            <CheckCircleIcon className="h-6 w-6 text-white flex-shrink-0" />
          )}
        </button>
      ))}
    </div>
  );
};

export default RoleSwitcher;