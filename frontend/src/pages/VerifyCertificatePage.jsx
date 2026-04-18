import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const VerifyCertificatePage = () => {
    const [refNumber, setRefNumber] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!refNumber) return;

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const res = await axios.get(`http://localhost:5000/api/certificates/verify/${refNumber}`);
            setResult(res.data.data);
            setLoading(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-2xl text-center mb-12">
                <div className="w-20 h-20 bg-primary-600 rounded-3xl flex items-center justify-center text-white font-bold text-4xl mb-8 mx-auto shadow-2xl shadow-primary-200">C</div>
                <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">Verify Certificate</h1>
                <p className="text-slate-500 text-lg max-w-md mx-auto">Validate the authenticity of certificates issued by our platform using the unique reference number.</p>
            </div>

            <div className="w-full max-w-xl bg-white p-10 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
                <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-4 mb-4">
                    <input
                        type="text"
                        value={refNumber}
                        onChange={(e) => setRefNumber(e.target.value)}
                        placeholder="CERT-XXXX-XXXX-XXXX-XXXX"
                        className="flex-1 px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 font-mono text-sm uppercase font-bold tracking-widest placeholder:font-sans placeholder:font-normal placeholder:tracking-normal"
                        required
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg active:scale-95 disabled:opacity-70"
                    >
                        {loading ? 'Verifying...' : 'Verify'}
                    </button>
                </form>

                <AnimatePresence mode="wait">
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="p-4 bg-red-50 text-red-600 rounded-2xl text-center text-sm font-bold"
                        >
                            ⚠️ {error}
                        </motion.div>
                    )}

                    {result && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-8 pt-8 border-t border-slate-100"
                        >
                            <div className="flex items-center gap-6 text-left">
                                <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center text-4xl">✅</div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-1">Authenticated Certificate</h3>
                                    <p className="text-slate-500 text-sm font-medium">This certificate is issued and verified by CampusEvent Platform.</p>
                                </div>
                            </div>

                            <div className="mt-8 grid grid-cols-2 gap-6 bg-slate-50 p-8 rounded-3xl border border-slate-100">
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Issued To</p>
                                    <p className="font-bold text-slate-900">{result.userId?.name}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Issue Date</p>
                                    <p className="font-bold text-slate-900">{new Date(result.issuedAt).toLocaleDateString()}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Event Name</p>
                                    <p className="font-bold text-slate-900">{result.eventId?.title}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Role</p>
                                    <p className="font-bold text-primary-600 bg-primary-50 px-3 py-1 rounded-full inline-block text-xs">{result.roleType}</p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <p className="mt-12 text-slate-400 text-sm font-medium">
                Back to <a href="/" className="text-slate-900 hover:text-primary-600 underline">Landing Page</a>
            </p>
        </div>
    );
};

export default VerifyCertificatePage;
