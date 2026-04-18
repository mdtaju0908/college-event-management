import React, { useEffect } from 'react';
import useEventStore from '../store/eventStore';
import useAuthStore from '../store/authStore';
import Sidebar from '../components/Sidebar';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const EventListPage = () => {
    const { events, fetchEvents, loading, joinEvent } = useEventStore();
    const { user } = useAuthStore();

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    return (
        <div className="flex min-h-screen bg-slate-50">
            <Sidebar />
            <main className="flex-1 p-8 md:p-12 overflow-y-auto">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Events</h1>
                        <p className="text-slate-500 mt-1 font-medium">Discover and participate in upcoming activities.</p>
                    </div>
                    {(user?.role === 'ADMIN' || user?.role === 'OWNER') && (
                        <Link to="/events/create" className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl font-bold shadow-lg transition-all">
                            + Create Event
                        </Link>
                    )}
                </header>

                {loading ? (
                    <div className="text-center py-20">Loading events...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {events.map((event) => (
                            <motion.div
                                key={event._id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl transition-all group"
                            >
                                <div className="h-48 bg-primary-100 relative">
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-primary-600">
                                        {event.status === 'ONGOING' ? 'Active' : event.status === 'COMPLETED' ? 'Closed' : 'Upcoming'}
                                    </div>
                                    <div className="w-full h-full flex items-center justify-center text-6xl opacity-20">📅</div>
                                </div>
                                <div className="p-8">
                                    <h3 className="text-xl font-bold text-slate-900 mb-2">{event.title}</h3>
                                    <p className="text-slate-500 text-sm mb-6 line-clamp-2">{event.description}</p>

                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</span>
                                            <span className="text-sm font-bold text-slate-900">{new Date(event.date).toLocaleDateString()}</span>
                                        </div>
                                        <div className="w-px h-8 bg-slate-100"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Code</span>
                                            <span className="text-sm font-bold text-slate-900">{event.code}</span>
                                        </div>
                                    </div>

                                    {user?.role === 'STUDENT' && (
                                        <button
                                            onClick={async () => {
                                                try {
                                                    const res = await api.get(`/api/forms/event/${event._id}`);
                                                    const forms = res.data.data || [];
                                                    const target = forms.find(f => f.roleAccess === 'STUDENT') || forms[0];
                                                    if (target) {
                                                        window.location.href = `/forms/${target._id}`;
                                                    } else {
                                                        toast.error('No registration form available');
                                                    }
                                                } catch {
                                                    toast.error('Failed to open registration form');
                                                }
                                            }}
                                            className="w-full py-4 bg-primary-50 hover:bg-primary-600 text-primary-600 hover:text-white font-bold rounded-2xl transition-all active:scale-95"
                                        >
                                            Register Now
                                        </button>
                                    )}

                                    {(user?.role === 'ADMIN' || user?.role === 'OWNER') && (
                                        <Link
                                            to={`/certificates/customize/${event._id}`}
                                            className="w-full py-4 bg-slate-50 hover:bg-slate-900 text-slate-900 hover:text-white font-bold rounded-2xl flex items-center justify-center transition-all"
                                        >
                                            Customize Certificate
                                        </Link>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default EventListPage;
