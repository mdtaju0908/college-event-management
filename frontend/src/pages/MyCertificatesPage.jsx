import React, { useEffect } from 'react';
import useCertificateStore from '../store/certificateStore';
import Sidebar from '../components/Sidebar';
import { motion } from 'framer-motion';

const MyCertificatesPage = () => {
    const { myCertificates, fetchMyCertificates, loading } = useCertificateStore();

    useEffect(() => {
        fetchMyCertificates();
    }, []);

    const handleDownload = (certId) => {
        // In a real app, this would call the backend download API
        // For now, we'll simulate a download link
        window.open(`http://localhost:5000/api/certificates/download/${certId}`, '_blank');
    };

    return (
        <div className="flex min-h-screen bg-slate-50">
            <Sidebar />
            <main className="flex-1 p-8 md:p-12 overflow-y-auto">
                <header className="mb-10">
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Certificates</h1>
                    <p className="text-slate-500 mt-1 font-medium">View and download your earned achievements.</p>
                </header>

                {loading ? (
                    <div className="text-center py-20 font-bold text-slate-400">Loading your certificates...</div>
                ) : myCertificates.length === 0 ? (
                    <div className="bg-white rounded-[2.5rem] p-20 text-center border border-slate-100 shadow-sm flex flex-col items-center">
                        <div className="text-6xl mb-6">📜</div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">No certificates yet</h2>
                        <p className="text-slate-500 max-w-sm mx-auto">Participate in events and complete duties to earn your certificates.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {myCertificates.map((cert) => (
                            <motion.div
                                key={cert._id}
                                whileHover={{ y: -5 }}
                                className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 flex flex-col justify-between"
                            >
                                <div>
                                    <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center text-3xl mb-6">🎓</div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-2">{cert.eventId?.title}</h3>
                                    <p className="text-xs font-bold text-primary-600 mb-1">{cert.roleType}</p>
                                    <p className="text-xs font-medium text-slate-400 font-mono tracking-tighter truncate">{cert.referenceNumber}</p>
                                </div>
                                <div className="mt-8 pt-8 border-t border-slate-50 flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{new Date(cert.issuedAt).toLocaleDateString()}</span>
                                    <button
                                        onClick={() => handleDownload(cert._id)}
                                        className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all"
                                    >
                                        Download PDF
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

export default MyCertificatesPage;
