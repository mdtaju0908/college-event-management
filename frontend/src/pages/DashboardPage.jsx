import React from 'react';
import useAuthStore from '../store/authStore';
import Sidebar from '../components/Sidebar';
import AdminDashboard from './AdminDashboardPage';
import { motion } from 'framer-motion';
import AdminDashboardPage from './AdminDashboardPage';

const DashboardPage = () => {
    const { user, logout } = useAuthStore();

    if (!user) return <div className="p-10 text-center">Please login to view dashboard</div>;

    const renderRoleDashboard = () => {
        switch (user.role) {
            case 'ADMIN':
                return <AdminDashboardPage />;
            case 'VOLUNTEER':
                return <VolunteerDashboard />;
            case 'OWNER':
                return <OwnerDashboard />;
            default:
                return <StudentDashboard />;
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50">
            <Sidebar />

            <main className="flex-1 p-8 md:p-12 overflow-y-auto">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                            Hello, {user.name.split(' ')[0]} 👋
                        </h1>
                        <p className="text-slate-500 mt-1 font-medium">Here&apos;s what&apos;s happening today.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-slate-900">{user.name}</p>
                            <p className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full inline-block mt-1">{user.role}</p>
                        </div>
                        <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center text-xl">👤</div>
                    </div>
                </header>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    {renderRoleDashboard()}
                </motion.div>
            </main>
        </div>
    );
};

// Role Specific Dashboards (Simplified for now)
const StudentDashboard = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Joined Events" value="12" icon="📅" trend="+2 this month" />
        <StatsCard title="Certificates" value="8" icon="📜" trend="Verified" />
        <StatsCard title="Rank" value="#14" icon="🏆" trend="In College" />
    </div>
);

const VolunteerDashboard = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Duty Assigned" value="4" icon="🛡️" trend="Current Week" />
        <StatsCard title="Hours Logged" value="42h" icon="⏱️" trend="+5h yesterday" />
        <StatsCard title="Points" value="850" icon="⭐" trend="Top 5%" />
    </div>
);



const OwnerDashboard = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Total Colleges" value="1" icon="🏛️" trend="Main Campus" />
        <StatsCard title="System Load" value="12%" icon="⚡" trend="Optimal" />
        <StatsCard title="Total Revenue" value="$0" icon="💰" trend="Not started" />
    </div>
);

const StatsCard = ({ title, value, icon, trend }) => (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
        <div className="flex justify-between items-start mb-4">
            <div className="text-3xl p-3 bg-slate-50 rounded-2xl group-hover:bg-primary-50 transition-colors">{icon}</div>
        </div>
        <h3 className="text-slate-500 font-bold text-sm uppercase tracking-wider mb-1">{title}</h3>
        <div className="flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-slate-900 tracking-tight">{value}</span>
            <span className="text-xs font-bold text-primary-600 ml-auto bg-primary-50 px-2.5 py-1 rounded-full">{trend}</span>
        </div>
    </div>
);

export default DashboardPage;
