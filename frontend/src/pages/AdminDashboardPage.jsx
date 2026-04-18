import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { 
    FaCalendarAlt, FaUsers, FaUserGraduate, FaFileAlt, 
    FaCertificate, FaPlus, FaEdit, FaShieldAlt
} from 'react-icons/fa';

const AdminDashboardPage = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Shared state for Students/Volunteers/Forms tabs
    const [selectedEventId, setSelectedEventId] = useState('');
    const [students, setStudents] = useState([]);
    const [volunteers, setVolunteers] = useState([]);
    const [duties, setDuties] = useState([]);

    const fetchStats = useCallback(async () => {
        try {
            const res = await api.get('/api/admin/stats');
            setStats(res.data.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load stats');
            setLoading(false);
        }
    }, []);

    const fetchEvents = useCallback(async () => {
        try {
            const res = await api.get('/api/admin/events');
            setEvents(res.data.data);
        } catch (err) {
            toast.error('Failed to load events');
        }
    }, []);

    useEffect(() => {
        fetchStats();
        if (activeTab === 'events') fetchEvents();
    }, [activeTab, fetchStats, fetchEvents]);

    // Fetch lists when event is selected
    useEffect(() => {
        if (selectedEventId) {
            if (activeTab === 'students') fetchEventStudents(selectedEventId);
            if (activeTab === 'volunteers') fetchEventVolunteers(selectedEventId);
        }
    
    }, [selectedEventId, activeTab]);

    const fetchEventStudents = async (eventId) => {
        try {
            const res = await api.get(`/api/admin/events/${eventId}/participants?role=STUDENT`);
            setStudents(res.data.data);
        } catch (err) {
            toast.error('Failed to load students');
        }
    };

    const fetchEventVolunteers = async (eventId) => {
        try {
            // Get participants with role VOLUNTEER
            const res = await api.get(`/api/admin/events/${eventId}/participants?role=VOLUNTEER`);
            setVolunteers(res.data.data);
            
            // Also fetch duties
            const dutiesRes = await api.get(`/api/admin/events/${eventId}/duties`);
            setDuties(dutiesRes.data.data);
        } catch (err) {
            toast.error('Failed to load volunteers info');
        }
    };

    const handleAssignDuty = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            eventId: selectedEventId,
            volunteerId: formData.get('volunteerId'),
            title: formData.get('title'),
            description: formData.get('description')
        };

        try {
            await api.post('/api/admin/duties', data);
            toast.success('Duty assigned successfully');
            e.target.reset();
            fetchEventVolunteers(selectedEventId); // Refresh list
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to assign duty');
        }
    };

    const handleCreateEvent = () => navigate('/create-event');

    if (loading) return <div className="p-10 text-center">Loading dashboard...</div>;

    const renderDashboard = () => (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard 
                    title="Total Events" 
                    value={stats?.totalEvents || 0} 
                    icon={<FaCalendarAlt className="text-blue-500" />} 
                    color="bg-blue-50"
                />
                <StatsCard 
                    title="Total Students" 
                    value={stats?.totalStudents || 0} 
                    icon={<FaUserGraduate className="text-green-500" />} 
                    color="bg-green-50"
                />
                <StatsCard 
                    title="Total Volunteers" 
                    value={stats?.totalVolunteers || 0} 
                    icon={<FaUsers className="text-purple-500" />} 
                    color="bg-purple-50"
                />
                <StatsCard 
                    title="Certificates Issued" 
                    value={stats?.certificatesIssued || 0} 
                    icon={<FaCertificate className="text-yellow-500" />} 
                    color="bg-yellow-50"
                />
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <ActionButton icon={<FaPlus />} label="Create Event" onClick={handleCreateEvent} primary />
                    <ActionButton icon={<FaFileAlt />} label="Create Form" onClick={() => setActiveTab('forms')} />
                    <ActionButton icon={<FaShieldAlt />} label="Assign Volunteer" onClick={() => setActiveTab('volunteers')} />
                    <ActionButton icon={<FaCertificate />} label="Generate Certificates" onClick={() => setActiveTab('certificates')} />
                </div>
            </div>
        </div>
    );

    const renderEvents = () => (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">Your Events</h2>
                <button onClick={handleCreateEvent} className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2">
                    <FaPlus /> Create Event
                </button>
            </div>

            {events.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100">
                    <p className="text-slate-500">No events found. Create your first event!</p>
                </div>
            ) : (
                <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-sm font-semibold uppercase tracking-wider">
                                    <th className="p-6">Event Name</th>
                                    <th className="p-6">Date</th>
                                    <th className="p-6">Status</th>
                                    <th className="p-6 text-center">Participants</th>
                                    <th className="p-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {events.map((event) => (
                                    <tr key={event._id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-6 font-bold text-slate-900">{event.title}</td>
                                        <td className="p-6 text-slate-600">{new Date(event.date).toLocaleDateString()}</td>
                                        <td className="p-6">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                event.status === 'UPCOMING' ? 'bg-blue-100 text-blue-700' :
                                                event.status === 'ONGOING' ? 'bg-green-100 text-green-700' :
                                                'bg-slate-100 text-slate-700'
                                            }`}>
                                                {event.status}
                                            </span>
                                        </td>
                                        <td className="p-6 text-center text-slate-600">
                                            {event.studentsCount || 0} Stu / {event.volunteersCount || 0} Vol
                                        </td>
                                        <td className="p-6 text-right">
                                            <div className="flex justify-end gap-3">
                                                <Link to={`/events/${event._id}/forms`} className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all" title="Manage Forms">
                                                    <FaFileAlt size={18} />
                                                </Link>
                                                <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Edit">
                                                    <FaEdit size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );

    const renderStudents = () => (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">Student Participation</h2>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">Select Event</label>
                <select 
                    value={selectedEventId} 
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full p-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-primary-500"
                    onClick={() => events.length === 0 && fetchEvents()}
                >
                    <option value="">-- Choose an Event --</option>
                    {events.map(e => <option key={e._id} value={e._id}>{e.title}</option>)}
                </select>
            </div>

            {selectedEventId && (
                <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-900">Participants List</h3>
                        <span className="bg-primary-50 text-primary-700 px-4 py-2 rounded-xl font-bold text-sm">
                            Total: {students.length}
                        </span>
                    </div>
                    {students.length === 0 ? (
                        <p className="text-slate-500 text-center py-10">No students found for this event.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-500 text-sm font-semibold uppercase tracking-wider">
                                        <th className="p-6">Name</th>
                                        <th className="p-6">Email</th>
                                        <th className="p-6">Joined At</th>
                                        <th className="p-6 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {students.map((student) => (
                                        <tr key={student._id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="p-6 font-bold text-slate-900">{student.userId?.name}</td>
                                            <td className="p-6 text-slate-600">{student.userId?.email}</td>
                                            <td className="p-6 text-slate-600">{new Date(student.createdAt).toLocaleDateString()}</td>
                                            <td className="p-6 text-right">
                                                <button className="text-primary-600 font-bold text-sm hover:underline">View Response</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );

    const renderVolunteers = () => (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900">Volunteer Management</h2>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">Select Event</label>
                <select 
                    value={selectedEventId} 
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full p-4 bg-slate-50 rounded-xl border-none font-bold text-slate-700 focus:ring-2 focus:ring-primary-500"
                    onClick={() => events.length === 0 && fetchEvents()}
                >
                    <option value="">-- Choose an Event --</option>
                    {events.map(e => <option key={e._id} value={e._id}>{e.title}</option>)}
                </select>
            </div>

            {selectedEventId && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Assign Duty Form */}
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm h-fit">
                        <h3 className="text-lg font-bold text-slate-900 mb-6">Assign New Duty</h3>
                        <form onSubmit={handleAssignDuty} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Volunteer</label>
                                <select name="volunteerId" required className="w-full p-3 bg-slate-50 rounded-xl border-none text-sm font-semibold">
                                    <option value="">Select Volunteer</option>
                                    {volunteers.map(v => (
                                        <option key={v.userId._id} value={v.userId._id}>{v.userId.name} ({v.userId.email})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Duty Title</label>
                                <input name="title" required placeholder="e.g. Crowd Control" className="w-full p-3 bg-slate-50 rounded-xl border-none text-sm font-semibold" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Description</label>
                                <textarea name="description" rows="3" placeholder="Details..." className="w-full p-3 bg-slate-50 rounded-xl border-none text-sm font-semibold"></textarea>
                            </div>
                            <button type="submit" className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors">
                                Assign Duty
                            </button>
                        </form>
                    </div>

                    {/* Duty List */}
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-900 mb-6">Assigned Duties</h3>
                        {duties.length === 0 ? (
                            <p className="text-slate-500 text-center py-10">No duties assigned yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {duties.map(duty => (
                                    <div key={duty._id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="font-bold text-slate-900">{duty.title}</div>
                                            <span className={`text-[10px] font-extrabold uppercase px-2 py-1 rounded-full ${
                                                duty.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                                duty.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>{duty.status}</span>
                                        </div>
                                        <div className="text-xs text-slate-500 mb-2">Assigned to: <span className="font-bold text-slate-700">{duty.volunteerId?.name}</span></div>
                                        <p className="text-sm text-slate-600">{duty.description}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );

    const renderForms = () => (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Form Management</h2>
            {events.length === 0 && (
                <div className="text-center py-10">
                    <p className="text-slate-500">No events found. Please create an event first.</p>
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {events.map((event) => (
                    <div key={event._id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center text-xl text-teal-600">📝</div>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                                event.status === 'UPCOMING' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                            }`}>{event.status}</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">{event.title}</h3>
                        <p className="text-slate-500 text-sm mb-6">Manage registration and feedback forms.</p>
                        <Link to={`/events/${event._id}/forms`} className="block w-full py-3 bg-slate-900 text-white text-center rounded-xl font-bold hover:bg-slate-800 transition-colors">
                            Manage Forms
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderCertificates = () => (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Certificate Control</h2>
            {events.length === 0 && (
                <div className="text-center py-10">
                    <p className="text-slate-500">No events found. Please create an event first.</p>
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {events.map((event) => (
                    <div key={event._id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center text-xl text-yellow-600">📜</div>
                            <div className="text-right">
                                <div className="text-2xl font-bold text-slate-900">{event.studentsCount || 0}</div>
                                <div className="text-[10px] text-slate-400 uppercase font-bold">Candidates</div>
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">{event.title}</h3>
                        <p className="text-slate-500 text-sm mb-6">Customize template and verify issuance.</p>
                        <div className="grid grid-cols-2 gap-3">
                            <Link to={`/certificates/customize/${event._id}`} className="py-3 bg-white border border-slate-200 text-slate-700 text-center rounded-xl font-bold hover:bg-slate-50 transition-colors">
                                Customize
                            </Link>
                            <button className="py-3 bg-slate-900 text-white text-center rounded-xl font-bold hover:bg-slate-800 transition-colors">
                                View Issued
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Tabs Navigation */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1">
                {['dashboard', 'events', 'students', 'volunteers', 'forms', 'certificates'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 rounded-t-2xl font-bold text-sm transition-all ${
                            activeTab === tab 
                            ? 'bg-white text-primary-600 border-x border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] translate-y-[1px]' 
                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                        }`}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                {activeTab === 'dashboard' && renderDashboard()}
                {activeTab === 'events' && renderEvents()}
                {activeTab === 'students' && renderStudents()}
                {activeTab === 'volunteers' && renderVolunteers()}
                {activeTab === 'forms' && renderForms()}
                {activeTab === 'certificates' && renderCertificates()}
            </motion.div>
        </div>
    );
};

const StatsCard = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-5 hover:shadow-md transition-all group">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl ${color} group-hover:scale-110 transition-transform`}>
            {icon}
        </div>
        <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
            <p className="text-3xl font-extrabold text-slate-900">{value}</p>
        </div>
    </div>
);

const ActionButton = ({ icon, label, onClick, primary }) => (
    <button 
        onClick={onClick}
        className={`p-6 rounded-2xl border flex flex-col items-center gap-3 transition-all hover:-translate-y-1 ${
            primary 
            ? 'bg-slate-900 text-white border-slate-900 shadow-lg' 
            : 'bg-white text-slate-600 border-slate-200 hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700 shadow-sm'
        }`}
    >
        <div className="text-2xl">{icon}</div>
        <div className="font-bold">{label}</div>
    </button>
);

export default AdminDashboardPage;
