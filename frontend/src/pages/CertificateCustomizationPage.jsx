import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import useCertificateStore from '../store/certificateStore';
import useEventStore from '../store/eventStore';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';

const CertificateCustomizationPage = () => {
    const { eventId } = useParams();
    const { fetchTemplate, saveTemplate, loading } = useCertificateStore();
    const { events, fetchEvents } = useEventStore();

    const [template, setTemplate] = useState({
        eventId,
        roleType: 'STUDENT',
        title: 'Certificate of Participation',
        description: 'This is to certify that {{name}} has successfully participated in {{eventTitle}}.',
        fontFamily: 'Inter',
        fontSize: 24,
        issueDate: new Date().toISOString().split('T')[0]
    });

    const event = events.find(e => e._id === eventId);

    useEffect(() => {
        if (!event) fetchEvents();
        const load = async () => {
            const data = await fetchTemplate(eventId, template.roleType);
            if (data) setTemplate(data);
        };
        load();
        
    }, [eventId, template.roleType, fetchEvents, fetchTemplate, event]);

    const handleSave = async () => {
        const success = await saveTemplate(template);
        if (success) {
            toast.success('Certificate template updated');
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50">
            <Sidebar />
            <main className="flex-1 p-8 md:p-12 overflow-y-auto">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Customize Certificate</h1>
                        <p className="text-slate-500 mt-1 font-medium">Design the certificate for {event?.title || 'Event'}.</p>
                    </div>
                    <button onClick={handleSave} disabled={loading} className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-primary-200 transition-all active:scale-95 disabled:opacity-70">
                        {loading ? 'Saving...' : 'Save Template'}
                    </button>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Controls */}
                    <div className="lg:col-span-1 space-y-8">
                        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900 mb-6">Text Content</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Certificate Title</label>
                                    <input
                                        type="text"
                                        value={template.title}
                                        onChange={(e) => setTemplate({ ...template, title: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 text-sm font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Description</label>
                                    <textarea
                                        rows="4"
                                        value={template.description}
                                        onChange={(e) => setTemplate({ ...template, description: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 text-sm font-medium"
                                    />
                                    <p className="text-[10px] text-slate-400 mt-2 italic px-1">Use {"{{name}}"} and {"{{eventTitle}}"} as placeholders.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900 mb-6">Aesthetics</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Font Family</label>
                                    <select
                                        value={template.fontFamily}
                                        onChange={(e) => setTemplate({ ...template, fontFamily: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 text-sm font-medium"
                                    >
                                        <option>Inter</option>
                                        <option>Playfair Display</option>
                                        <option>Montserrat</option>
                                        <option>Arial</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Font Size</label>
                                    <input
                                        type="number"
                                        value={template.fontSize}
                                        onChange={(e) => setTemplate({ ...template, fontSize: parseInt(e.target.value) })}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 text-sm font-medium"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Live Preview */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center gap-4 mb-2">
                            <button
                                onClick={() => setTemplate({ ...template, roleType: 'STUDENT' })}
                                className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${template.roleType === 'STUDENT' ? 'bg-slate-900 text-white' : 'bg-white text-slate-500 hover:bg-slate-100'}`}
                            >
                                Student Template
                            </button>
                            <button
                                onClick={() => setTemplate({ ...template, roleType: 'VOLUNTEER' })}
                                className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${template.roleType === 'VOLUNTEER' ? 'bg-slate-900 text-white' : 'bg-white text-slate-500 hover:bg-slate-100'}`}
                            >
                                Volunteer Template
                            </button>
                        </div>

                        <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl shadow-slate-200 aspect-[1.414/1] flex flex-col items-center justify-center text-center border-[20px] border-slate-50 relative overflow-hidden">
                            {/* Decorative Background */}
                            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                                <div className="absolute top-10 left-10 w-40 h-40 border-8 border-slate-900 rounded-full"></div>
                                <div className="absolute bottom-10 right-10 w-60 h-60 border-8 border-slate-900 rounded-full"></div>
                            </div>

                            <motion.div
                                key={`${template.title}-${template.roleType}`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="z-10 w-full"
                            >
                                <div className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center text-white font-bold text-4xl mb-12 mx-auto">C</div>

                                <h2 style={{ fontFamily: template.fontFamily }} className="text-4xl md:text-5xl font-black text-slate-900 mb-8 uppercase tracking-tighter">
                                    {template.title}
                                </h2>

                                <p style={{ fontSize: `${template.fontSize}px`, fontFamily: template.fontFamily }} className="text-slate-600 max-w-2xl mx-auto leading-relaxed mb-12">
                                    {template.description
                                        .replace('{{name}}', 'Student Name')
                                        .replace('{{eventTitle}}', event?.title || 'Event Name')
                                    }
                                </p>

                                <div className="flex justify-between items-end w-full max-w-2xl mx-auto mt-16 px-10">
                                    <div className="text-left">
                                        <div className="w-32 h-px bg-slate-300 mb-2"></div>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Date</p>
                                        <p className="text-sm font-bold text-slate-900">{new Date(template.issueDate).toLocaleDateString()}</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="w-32 h-px bg-slate-300 mb-2 ml-auto"></div>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Authorized Signatory</p>
                                        <p className="text-sm font-bold text-slate-900">Faculty In-charge</p>
                                    </div>
                                </div>

                                <div className="mt-16 text-[10px] font-bold text-slate-300 tracking-[0.2em]">
                                    VERIFICATION ID: CERT-{event?.code || 'CODE'}-STU-2026-XXXXX
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CertificateCustomizationPage;
