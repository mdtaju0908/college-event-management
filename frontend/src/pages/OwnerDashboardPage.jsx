import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { 
    FaUsers, FaUserTie, FaUserGraduate, FaCalendarAlt, 
    FaFileAlt, FaCertificate, FaTrash, FaCheckCircle, FaBan 
} from 'react-icons/fa';

const OwnerDashboardPage = () => {
    const [stats, setStats] = useState(null);
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            const [statsRes, adminsRes] = await Promise.all([
                api.get('/api/owner/stats'),
                api.get('/api/owner/admins')
            ]);
            setStats(statsRes.data.data);
            setAdmins(adminsRes.data.data);
            setLoading(false);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to fetch data');
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleStatusUpdate = async (id, status) => {
        try {
            await api.patch(`/api/owner/admin/${id}/status`, { status });
            toast.success(`Admin ${status === 'ACTIVE' ? 'approved' : 'blocked'} successfully`);
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update status');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this admin?')) return;
        try {
            await api.delete(`/api/owner/admin/${id}`);
            toast.success('Admin deleted successfully');
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete admin');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <header className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Owner Dashboard</h1>
                <p className="text-slate-500 mt-2">Manage your platform and administrators</p>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatsCard 
                    title="Total Students" 
                    value={stats?.users?.students || 0} 
                    icon={<FaUserGraduate className="text-blue-500" />} 
                    color="bg-blue-50"
                />
                <StatsCard 
                    title="Total Volunteers" 
                    value={stats?.users?.volunteers || 0} 
                    icon={<FaUsers className="text-green-500" />} 
                    color="bg-green-50"
                />
                <StatsCard 
                    title="Total Admins" 
                    value={stats?.users?.admins || 0} 
                    icon={<FaUserTie className="text-purple-500" />} 
                    color="bg-purple-50"
                />
                <StatsCard 
                    title="Total Events" 
                    value={stats?.content?.events || 0} 
                    icon={<FaCalendarAlt className="text-orange-500" />} 
                    color="bg-orange-50"
                />
                <StatsCard 
                    title="Forms Created" 
                    value={stats?.content?.forms || 0} 
                    icon={<FaFileAlt className="text-teal-500" />} 
                    color="bg-teal-50"
                />
                <StatsCard 
                    title="Certificates Issued" 
                    value={stats?.content?.certificates || 0} 
                    icon={<FaCertificate className="text-yellow-500" />} 
                    color="bg-yellow-50"
                />
            </div>

            {/* Admin Management Table */}
            <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800">Administrator Management</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-sm font-semibold uppercase tracking-wider">
                                <th className="p-6">Name</th>
                                <th className="p-6">Email</th>
                                <th className="p-6">Status</th>
                                <th className="p-6 text-center">Stats (Events/Forms)</th>
                                <th className="p-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {admins.map((admin) => (
                                <tr key={admin._id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-6 font-semibold text-slate-700">{admin.name}</td>
                                    <td className="p-6 text-slate-600">{admin.email}</td>
                                    <td className="p-6">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                                            admin.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                                            admin.status === 'BLOCKED' ? 'bg-red-100 text-red-700' :
                                            'bg-yellow-100 text-yellow-700'
                                        }`}>
                                            {admin.status}
                                        </span>
                                    </td>
                                    <td className="p-6 text-center text-slate-600">
                                        {admin.stats?.events || 0} / {admin.stats?.forms || 0}
                                    </td>
                                    <td className="p-6">
                                        <div className="flex items-center justify-end gap-3">
                                            {admin.status !== 'ACTIVE' && (
                                                <button 
                                                    onClick={() => handleStatusUpdate(admin._id, 'ACTIVE')}
                                                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-all tooltip"
                                                    title="Approve / Activate"
                                                >
                                                    <FaCheckCircle size={18} />
                                                </button>
                                            )}
                                            {admin.status !== 'BLOCKED' && (
                                                <button 
                                                    onClick={() => handleStatusUpdate(admin._id, 'BLOCKED')}
                                                    className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                                                    title="Block"
                                                >
                                                    <FaBan size={18} />
                                                </button>
                                            )}
                                            <button 
                                                onClick={() => handleDelete(admin._id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                title="Delete"
                                            >
                                                <FaTrash size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {admins.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-500">
                                        No administrators found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StatsCard = ({ title, value, icon, color }) => (
    <motion.div 
        whileHover={{ y: -5 }}
        className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 flex items-center gap-5"
    >
        <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center text-2xl`}>
            {icon}
        </div>
        <div>
            <p className="text-slate-500 text-sm font-semibold">{title}</p>
            <h3 className="text-2xl font-extrabold text-slate-900">{value}</h3>
        </div>
    </motion.div>
);

export default OwnerDashboardPage;
