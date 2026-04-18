import { create } from 'zustand';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api/certificates';

const useCertificateStore = create((set) => ({
    templates: {},
    myCertificates: [],
    loading: false,

    fetchTemplate: async (eventId, roleType) => {
        set({ loading: true });
        const token = localStorage.getItem('token');
        try {
            const res = await axios.get(`${API_URL}/templates/${eventId}/${roleType}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            set((state) => ({
                templates: { ...state.templates, [`${eventId}_${roleType}`]: res.data.data },
                loading: false
            }));
            return res.data.data;
        } catch (err) {
            set({ loading: false });
            return null;
        }
    },

    saveTemplate: async (templateData) => {
        set({ loading: true });
        const token = localStorage.getItem('token');
        try {
            const res = await axios.post(`${API_URL}/templates`, templateData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            set((state) => ({
                templates: { ...state.templates, [`${templateData.eventId}_${templateData.roleType}`]: res.data.data },
                loading: false
            }));
            toast.success('Template saved successfully');
            return true;
        } catch (err) {
            set({ loading: false });
            toast.error('Failed to save template');
            return false;
        }
    },

    fetchMyCertificates: async () => {
        set({ loading: true });
        const token = localStorage.getItem('token');
        try {
            const res = await axios.get(`${API_URL}/my`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            set({ myCertificates: res.data.data, loading: false });
        } catch (err) {
            set({ loading: false });
            toast.error('Failed to fetch certificates');
        }
    },

    issueCertificates: async (eventId, userIds, roleType) => {
        set({ loading: true });
        const token = localStorage.getItem('token');
        try {
            await axios.post(`${API_URL}/issue/${eventId}`, { userIds, roleType }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Certificates issued successfully');
            set({ loading: false });
            return true;
        } catch (err) {
            set({ loading: false });
            toast.error('Failed to issue certificates');
            return false;
        }
    }
}));

export default useCertificateStore;
