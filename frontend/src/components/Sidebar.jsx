import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const Sidebar = () => {
    const { logout, user } = useAuthStore();
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    if (!token || !user) {
        return null;
    }

    let menuItems = [];

    if (user.role === 'OWNER') {
        menuItems = [
            { label: 'Owner Dashboard', path: '/owner', icon: '👑' },
            // Owner has read-only access to other things, but main focus is dashboard
            // Adding other items if needed, but per spec "Hide Owner UI from other roles" 
            // and "Separate sidebar & UI for Owner". 
            // Assuming owner might want to see events too (read-only) as per "Full read-only access to all events & forms"
            { label: 'Events', path: '/events', icon: '📅' },
            { label: 'Certificates', path: '/certificates', icon: '📜' },
        ];
    } else {
        menuItems = [
            { label: 'Dashboard', path: '/dashboard', icon: '🏠' },
            { label: 'Events', path: '/events', icon: '📅' },
            { label: 'Certificates', path: '/certificates', icon: '📜' },
            { label: 'Profile', path: '/profile', icon: '👤' },
        ];
        
        if (user?.role === 'ADMIN') {
             // Admin specific items if any
        }
    }

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <aside className="w-72 bg-white border-r border-slate-100 flex flex-col p-6 hidden lg:flex">
            <div className="flex items-center gap-3 mb-10 px-2">
                <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">C</div>
                <span className="text-xl font-bold text-slate-900 tracking-tight">CampusEvent</span>
            </div>

            <nav className="flex-1 space-y-2">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-4 px-4 py-4 rounded-2xl font-bold text-sm transition-all ${isActive
                                ? 'bg-slate-900 text-white shadow-xl shadow-slate-200'
                                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                            }`
                        }
                    >
                        <span className="text-xl">{item.icon}</span>
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            {token && (
                <div className="mt-auto pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-3 px-2 mb-4">
                        <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0">
                            {user?.profileImage ? (
                                <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold">
                                    {user?.name?.charAt(0) || 'U'}
                                </div>
                            )}
                        </div>
                        <div className="overflow-hidden">
                            <h4 className="font-bold text-slate-900 text-sm truncate">{user?.name}</h4>
                            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-4 py-3 rounded-xl font-bold text-sm text-red-500 hover:bg-red-50 transition-all"
                    >
                        <span className="text-xl">🚪</span>
                        Logout
                    </button>
                </div>
            )}
        </aside>
    );
};

export default Sidebar;
