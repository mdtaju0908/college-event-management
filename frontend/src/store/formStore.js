import { create } from 'zustand';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api/forms';

const useFormStore = create((set) => ({
    forms: [],
    loading: false,

    fetchForms: async (eventId) => {
        set({ loading: true });
        const token = localStorage.getItem('token');
        try {
            const res = await axios.get(`${API_URL}/event/${eventId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            set({ forms: res.data.data, loading: false });
        } catch (err) {
            set({ loading: false });
            toast.error('Failed to fetch forms');
        }
    },

    createForm: async (formData) => {
        set({ loading: true });
        const token = localStorage.getItem('token');
        try {
            const res = await axios.post(API_URL, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            set((state) => ({ forms: [res.data.data, ...state.forms], loading: false }));
            toast.success('Form created successfully');
            return true;
        } catch (err) {
            set({ loading: false });
            toast.error('Failed to create form');
            return false;
        }
    },

    fetchForm: async (formId) => {
        try {
            const res = await axios.get(`${API_URL}/${formId}`);
            return res.data.data;
        } catch {
            toast.error('Failed to load form');
            return null;
        }
    },

    submitForm: async (formId, answers) => {
        const token = localStorage.getItem('token');
        try {
            await axios.post(`${API_URL}/${formId}/submit`, { answers }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Submitted successfully');
            return true;
        } catch (err) {
            toast.error(err.response?.data?.message || 'Submission failed');
            return false;
        }
    }
}));

export default useFormStore;
