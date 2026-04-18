import { create } from 'zustand';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api/auth';

const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    loading: false,

    register: async (userData) => {
        set({ loading: true });
        try {
            const res = await axios.post(`${API_URL}/register`, userData);
            set({ user: res.data.user, token: res.data.token, loading: false });
            localStorage.setItem('user', JSON.stringify(res.data.user));
            localStorage.setItem('token', res.data.token);
            toast.success('Registration successful!');
            return true;
        } catch (err) {
            set({ loading: false });
            toast.error(err.response?.data?.message || 'Registration failed');
            return false;
        }
    },

    sendEmailOtp: async (name, email) => {
        set({ loading: true });
        try {
            await axios.post(`${API_URL}/send-email-otp`, { name, email });
            set({ loading: false });
            toast.success('OTP sent to email!');
            return true;
        } catch (err) {
            set({ loading: false });
            toast.error(err.response?.data?.message || 'Failed to send OTP');
            return false;
        }
    },

    verifyEmailOtp: async (email, otp) => {
        set({ loading: true });
        try {
            await axios.post(`${API_URL}/verify-email-otp`, { email, otp });
            set({ loading: false });
            toast.success('OTP verified!');
            return true;
        } catch (err) {
            set({ loading: false });
            toast.error(err.response?.data?.message || 'Invalid OTP');
            return false;
        }
    },

    login: async (email, password) => {
        set({ loading: true });
        try {
            const res = await axios.post(`${API_URL}/login`, { email, password });
            set({ user: res.data.user, token: res.data.token, loading: false });
            localStorage.setItem('user', JSON.stringify(res.data.user));
            localStorage.setItem('token', res.data.token);
            toast.success('Welcome back!');
            return true;
        } catch (err) {
            set({ loading: false });
            toast.error(err.response?.data?.message || 'Login failed');
            return false;
        }
    },

    logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        toast.success('Logged out');
    },

    updateUser: (updatedUser) => {
        set((state) => {
            const newUser = { ...state.user, ...updatedUser };
            localStorage.setItem('user', JSON.stringify(newUser));
            return { user: newUser };
        });
    }
}));

export default useAuthStore;
