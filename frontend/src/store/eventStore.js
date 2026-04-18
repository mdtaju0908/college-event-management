import { create } from 'zustand';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api/events';

const useEventStore = create((set, get) => ({
    events: [],
    loading: false,

    fetchEvents: async () => {
        set({ loading: true });
        try {
            const res = await axios.get(API_URL);
            set({ events: res.data.data, loading: false });
        } catch (err) {
            set({ loading: false });
            toast.error('Failed to fetch events');
        }
    },

    createEvent: async (eventData) => {
        set({ loading: true });
        const token = localStorage.getItem('token');
        try {
            const res = await axios.post(API_URL, eventData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            set((state) => ({ events: [res.data.data, ...state.events], loading: false }));
            toast.success('Event created successfully');
            return true;
        } catch (err) {
            set({ loading: false });
            toast.error(err.response?.data?.message || 'Failed to create event');
            return false;
        }
    },

    joinEvent: async (eventId) => {
        const token = localStorage.getItem('token');
        try {
            await axios.post(`${API_URL}/${eventId}/join`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Joined event successfully');
            get().fetchEvents();
            return true;
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to join event');
            return false;
        }
    }
}));

export default useEventStore;
