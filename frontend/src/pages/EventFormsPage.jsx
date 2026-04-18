import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import useFormStore from '../store/formStore';
import { motion } from 'framer-motion';
import api from '../services/api';

const EventFormsPage = () => {
    const { eventId } = useParams();
    const { forms, fetchForms, loading } = useFormStore();

    useEffect(() => {
        fetchForms(eventId);
    }, [eventId, fetchForms]);

    return (
        <div className="flex min-h-screen bg-slate-50">
            <Sidebar />
            <main className="flex-1 p-8 md:p-12 overflow-y-auto">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Event Forms</h1>
                        <p className="text-slate-500 mt-1 font-medium">Manage registration and participation forms.</p>
                    </div>
                    <Link to={`/events/${eventId}/forms/create`} className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-primary-200 transition-all">
                        + New Form
                    </Link>
                </header>

                {loading ? (
                    <div className="text-center py-20 font-bold text-slate-400">Loading forms...</div>
                ) : forms.length === 0 ? (
                    <div className="bg-white rounded-[2.5rem] p-20 text-center border border-slate-100 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900 mb-2">No forms created yet</h2>
                        <p className="text-slate-500 mb-8">Start by creating your first registration form.</p>
                        <Link to={`/events/${eventId}/forms/create`} className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold">
                            Create Form
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {forms.map((form) => (
                            <motion.div
                                key={form._id}
                                className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-2xl">📝</div>
                                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-extrabold uppercase rounded-full">Active</span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">{form.title}</h3>
                                <p className="text-slate-500 text-sm mb-2">{form.questions?.length || 0} Questions</p>
                                <p className="text-slate-500 text-sm mb-8">Responses: {form.responsesCount ?? 0}</p>

                                <div className="flex gap-3">
                                    <a href={`/forms/${form._id}`} target="_blank" rel="noreferrer" className="flex-1 py-3 bg-slate-50 hover:bg-slate-100 rounded-xl font-bold text-xs text-center transition-all">Open Form Link</a>
                                    <button
                                        onClick={() => navigator.clipboard.writeText(`${window.location.origin}/forms/${form._id}`)}
                                        className="flex-1 py-3 bg-slate-50 hover:bg-slate-100 rounded-xl font-bold text-xs transition-all"
                                    >
                                        Copy Link
                                    </button>
                                    <a
                                        href={`/forms/${form._id}/responses`}
                                        className="flex-1 py-3 bg-slate-50 hover:bg-slate-100 rounded-xl font-bold text-xs text-center transition-all"
                                    >
                                        View Responses
                                    </a>
                                    <button
                                        onClick={async () => {
                                            const res = await api.get(`/api/forms/${form._id}/export/excel`, { responseType: 'blob' });
                                            const url = window.URL.createObjectURL(new Blob([res.data]));
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `${form.title}-responses.xlsx`;
                                            a.click();
                                            window.URL.revokeObjectURL(url);
                                        }}
                                        className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold text-xs transition-all"
                                    >
                                        Export Excel
                                    </button>
                                    <button
                                        onClick={async () => {
                                            const res = await api.get(`/api/forms/${form._id}/export/pdf`, { responseType: 'blob' });
                                            const url = window.URL.createObjectURL(new Blob([res.data]));
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `${form.title}-responses.pdf`;
                                            a.click();
                                            window.URL.revokeObjectURL(url);
                                        }}
                                        className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold text-xs transition-all"
                                    >
                                        Export PDF
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default EventFormsPage;
