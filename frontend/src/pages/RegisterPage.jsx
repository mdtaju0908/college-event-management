import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { toast } from 'react-hot-toast';

const RegisterPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { register, sendEmailOtp, verifyEmailOtp, loading } = useAuthStore();

    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        otp: '',
        password: '',
        confirmPassword: '',
        role: searchParams.get('role') || 'STUDENT'
    });

    const [timer, setTimer] = useState(120);
    const [canResend, setCanResend] = useState(false);

    // Timer logic
    useEffect(() => {
        let interval;
        if (step === 2 && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setCanResend(true);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRoleSelect = (role) => {
        setFormData({ ...formData, role });
    };

    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.email) {
            toast.error('Please fill in all fields');
            return;
        }
        
        const success = await sendEmailOtp(formData.name, formData.email);
        if (success) {
            setStep(2);
            setTimer(120);
            setCanResend(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (!formData.otp || formData.otp.length !== 6) {
            toast.error('Please enter a valid 6-digit OTP');
            return;
        }

        const success = await verifyEmailOtp(formData.email, formData.otp);
        if (success) {
            setStep(3);
        }
    };

    const handleResendOtp = async () => {
        const success = await sendEmailOtp(formData.name, formData.email);
        if (success) {
            setTimer(120);
            setCanResend(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (formData.password.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        const success = await register({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: formData.role
        });

        if (success) {
            navigate('/dashboard');
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 overflow-hidden"
            >
                <div className="p-10 md:p-12">
                    <div className="mb-10 text-center">
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create Account</h1>
                        <p className="text-slate-500 mt-2">
                            {step === 1 && "Join your college event community today"}
                            {step === 2 && "We sent a code to your email"}
                            {step === 3 && "Secure your account"}
                        </p>
                    </div>

                    {/* Step Indicator */}
                    <div className="flex justify-center mb-8 gap-2">
                        {[1, 2, 3].map((s) => (
                            <div 
                                key={s} 
                                className={`h-2 rounded-full transition-all duration-300 ${
                                    s === step ? 'w-8 bg-primary-600' : 
                                    s < step ? 'w-2 bg-primary-600' : 'w-2 bg-slate-200'
                                }`}
                            />
                        ))}
                    </div>

                    <form className="space-y-5">
                        
                        {/* STEP 1: Personal Info */}
                        {step === 1 && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-5"
                            >
                                <div className="grid grid-cols-2 gap-4">
                                    {['STUDENT', 'VOLUNTEER', 'ADMIN'].map((role) => (
                                        <button
                                            key={role}
                                            type="button"
                                            onClick={() => handleRoleSelect(role)}
                                            className={`py-3 px-4 rounded-xl text-xs font-bold transition-all border ${formData.role === role
                                                    ? 'bg-primary-600 border-primary-600 text-white shadow-lg shadow-primary-100'
                                                    : 'bg-white border-slate-200 text-slate-600 hover:border-primary-300'
                                                }`}
                                        >
                                            {role}
                                        </button>
                                    ))}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                        placeholder="name@college.edu"
                                        required
                                    />
                                </div>

                                <button
                                    onClick={handleSendOtp}
                                    disabled={loading}
                                    className="w-full py-4 mt-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl shadow-xl shadow-primary-200 transition-all active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                                >
                                    {loading ? 'Sending OTP...' : 'Send OTP'}
                                </button>
                            </motion.div>
                        )}

                        {/* STEP 2: OTP Verification */}
                        {step === 2 && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-5"
                            >
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">
                                        Enter 6-digit Code sent to <span className="text-primary-600">{formData.email}</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="otp"
                                        value={formData.otp}
                                        onChange={handleChange}
                                        maxLength={6}
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-center text-2xl tracking-widest"
                                        placeholder="000000"
                                        required
                                    />
                                </div>

                                <div className="text-center text-sm text-slate-500">
                                    {timer > 0 ? (
                                        <span>Code expires in <span className="font-mono font-bold text-slate-700">{formatTime(timer)}</span></span>
                                    ) : (
                                        <button 
                                            type="button" 
                                            onClick={handleResendOtp}
                                            className="text-primary-600 font-bold hover:underline"
                                        >
                                            Resend OTP
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setStep(1)}
                                        className="col-span-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl transition-all"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={handleVerifyOtp}
                                        disabled={loading}
                                        className="col-span-2 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl shadow-xl shadow-primary-200 transition-all active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                                    >
                                        {loading ? 'Verifying...' : 'Verify OTP'}
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* STEP 3: Create Password */}
                        {step === 3 && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-5"
                            >
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Create Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                        placeholder="Min 8 characters"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Confirm Password</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                        placeholder="Re-enter password"
                                        required
                                    />
                                </div>

                                <button
                                    onClick={handleRegister}
                                    disabled={loading}
                                    className="w-full py-4 mt-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl shadow-xl shadow-primary-200 transition-all active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                                >
                                    {loading ? 'Creating Account...' : 'Create Account'}
                                </button>
                            </motion.div>
                        )}
                    </form>
                </div>
                
                <div className="bg-slate-50 p-8 text-center border-t border-slate-100">
                    <p className="text-slate-500">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-600 font-bold hover:underline">
                            Sign In
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default RegisterPage;
