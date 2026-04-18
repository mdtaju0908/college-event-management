import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const LandingPage = () => {
    const [demo, setDemo] = useState(false);
    const [role, setRole] = useState('STUDENT');
    const roleTabs = [
        { key: 'STUDENT', label: 'Student' },
        { key: 'VOLUNTEER', label: 'Volunteer' },
        { key: 'ADMIN', label: 'Admin' },
    ];
    const PreviewCard = ({ title, value, trend, icon }) => (
        <motion.div whileHover={{ y: -4 }} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
                <div className="text-2xl">{icon}</div>
                <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-full">{trend}</span>
            </div>
            <div className="text-slate-500 text-sm font-semibold">{title}</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">{value}</div>
        </motion.div>
    );
    return (
        <div className="min-h-screen bg-slate-50 overflow-hidden">
            {/* Navbar */}
            <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">C</div>
                    <span className="text-xl font-bold text-slate-900 tracking-tight">CampusEvent</span>
                </div>
                <div className="flex items-center gap-6">
                    <button onClick={() => setDemo(true)} className="text-primary-700 font-semibold hover:text-primary-800">Explore without Login</button>
                    <Link to="/login" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">Login</Link>
                    <Link to="/register" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-full font-semibold shadow-lg shadow-primary-200 transition-all hover:scale-105 active:scale-95">Get Started</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-20 pb-32 px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="z-10"
                >
                    <span className="inline-block px-4 py-1.5 mb-6 text-sm font-semibold text-primary-700 bg-primary-50 rounded-full">
                        New Platform for College Events
                    </span>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-[1.1] mb-8">
                        Manage Events, Empower <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-indigo-600">Students & Volunteers</span>
                    </h1>
                    <p className="text-lg text-slate-600 max-w-2xl mb-12">
                        A complete platform for colleges to organize events, track student participation,
                        assign volunteer duties, and automatically generate verified certificates.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link to="/register" className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-xl transition-all hover:-translate-y-1">
                            Join as Student
                        </Link>
                        <Link to="/register?role=ADMIN" className="bg-white hover:bg-slate-50 text-slate-900 px-8 py-4 rounded-2xl font-bold text-lg shadow-lg border border-slate-200 transition-all hover:-translate-y-1">
                            College Admin Access
                        </Link>
                        <button onClick={() => setDemo(true)} className="bg-white hover:bg-slate-50 text-slate-900 px-8 py-4 rounded-2xl font-bold text-lg shadow-lg border border-slate-200 transition-all hover:-translate-y-1">
                            Try Demo Mode
                        </button>
                    </div>
                </motion.div>

                {/* Decorative Elements */}
                <div className="absolute top-0 -left-64 w-[600px] h-[600px] bg-primary-200/30 rounded-full blur-3xl -z-10 animate-pulse"></div>
                <div className="absolute bottom-0 -right-64 w-[600px] h-[600px] bg-indigo-200/30 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
            </section>

            <section className="bg-white py-32 px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { title: 'Event Management', desc: 'Create and manage multiple events with ease.', icon: '📅' },
                            { title: 'Auto Certificates', desc: 'Generate verified PDF certificates automatically.', icon: '📜' },
                            { title: 'Role Dashboards', desc: 'Dedicated views for Students, Volunteers, and Admins.', icon: '📊' }
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -5 }}
                                className="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-primary-100 transition-all"
                            >
                                <div className="text-4xl mb-6">{feature.icon}</div>
                                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                                <p className="text-slate-600">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
            <section className="bg-white px-8 pb-24">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">Live Dashboard Previews</h2>
                        <div className="flex gap-2">
                            {roleTabs.map(t => (
                                <button key={t.key} onClick={() => setRole(t.key)} className={`px-4 py-2 rounded-full text-sm font-bold ${role === t.key ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700'}`}>{t.label}</button>
                            ))}
                        </div>
                    </div>
                    <motion.div key={role} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {role === 'STUDENT' && (
                            <>
                                <PreviewCard title="Joined Events" value="12" trend="+2 this month" icon="📅" />
                                <PreviewCard title="Certificates" value="8" trend="Verified" icon="✅" />
                                <PreviewCard title="Rank" value="#14" trend="In College" icon="🏆" />
                            </>
                        )}
                        {role === 'VOLUNTEER' && (
                            <>
                                <PreviewCard title="Duty Assigned" value="4" trend="Current Week" icon="🛡️" />
                                <PreviewCard title="Hours Logged" value="42h" trend="+5h yesterday" icon="⏱️" />
                                <PreviewCard title="Points" value="850" trend="Top 5%" icon="⭐" />
                            </>
                        )}
                        {role === 'ADMIN' && (
                            <>
                                <PreviewCard title="Total Students" value="1,240" trend="+45 new" icon="👥" />
                                <PreviewCard title="Active Events" value="6" trend="2 closing soon" icon="🚀" />
                                <PreviewCard title="Certificates Issued" value="450" trend="98% success" icon="📜" />
                            </>
                        )}
                    </motion.div>
                    {demo && (
                        <div className="mt-6 text-slate-600 text-sm">Demo mode enabled. Data shown is illustrative.</div>
                    )}
                </div>
            </section>
            <section className="px-8 py-20">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-8">Certificate Preview</h2>
                    <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-gradient-to-br from-slate-100 to-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                            <div className="relative bg-white rounded-xl border border-slate-200 p-8 aspect-video">
                                <div className="absolute inset-0 rounded-xl ring-2 ring-primary-200/60"></div>
                                <div className="text-center">
                                    <div className="text-2xl font-extrabold text-slate-900">Certificate of Participation</div>
                                    <div className="mt-2 text-slate-600">This certifies that <span className="font-bold">Jane Doe</span> has successfully participated in <span className="font-bold">TechFest 2025</span>.</div>
                                    <div className="mt-6 flex items-center justify-center gap-12">
                                        <div className="text-center">
                                            <div className="font-bold text-slate-900">Event Head</div>
                                            <div className="text-slate-500 text-sm">Signature</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="font-bold text-slate-900">Dean</div>
                                            <div className="text-slate-500 text-sm">Signature</div>
                                        </div>
                                    </div>
                                    <div className="mt-8 text-xs text-slate-500">Ref No: CERT-TECHFEST-STU-2025-AB12CD</div>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col justify-center">
                            <div className="text-lg text-slate-600">Admins can customize titles, descriptions, fonts, and branding. Certificates are generated as PDFs with unique reference numbers for instant verification.</div>
                            <div className="mt-6 flex gap-3">
                                <Link to="/certificates" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg">View My Certificates</Link>
                                <Link to="/verify" className="bg-white hover:bg-slate-50 text-slate-900 px-6 py-3 rounded-xl font-bold border border-slate-200">Verify a Certificate</Link>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
            <section className="px-8 py-16 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <motion.div whileHover={{ y: -4 }} className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
                            <div className="text-xl font-bold text-slate-900">Secure</div>
                            <div className="text-slate-600 mt-2">Role-based access and verified certificates.</div>
                        </motion.div>
                        <motion.div whileHover={{ y: -4 }} className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
                            <div className="text-xl font-bold text-slate-900">Reliable</div>
                            <div className="text-slate-600 mt-2">Built for academic workflows and compliance.</div>
                        </motion.div>
                        <motion.div whileHover={{ y: -4 }} className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
                            <div className="text-xl font-bold text-slate-900">Premium</div>
                            <div className="text-slate-600 mt-2">Modern UI with smooth animations and polish.</div>
                        </motion.div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;
