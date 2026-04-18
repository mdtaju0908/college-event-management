import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import useFormStore from '../store/formStore';
import useEventStore from '../store/eventStore';
import { motion } from 'framer-motion';

const FormBuilderPage = () => {
    const { eventId } = useParams();
    const navigate = useNavigate();
    const { createForm, loading } = useFormStore();
    const { events, fetchEvents } = useEventStore();

    const [formTitle, setFormTitle] = useState('Registration Form');
    const [selectedEventId, setSelectedEventId] = useState(eventId || '');
    const [formType, setFormType] = useState('INDIVIDUAL');
    const [questions, setQuestions] = useState([
        { label: 'Full Name', type: 'text', required: true },
        { label: 'College ID', type: 'text', required: true }
    ]);

    useEffect(() => {
        if (!eventId) fetchEvents();
    }, [eventId, fetchEvents]);

    const addQuestion = () => {
        setQuestions([...questions, { label: 'New Question', type: 'text', required: false }]);
    };

    const removeQuestion = (index) => {
        setQuestions(questions.filter((_, i) => i !== index));
    };

    const updateQuestion = (index, field, value) => {
        const newQuestions = [...questions];
        newQuestions[index][field] = value;
        setQuestions(newQuestions);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const roleAccess =
            formType === 'Student Registration' ? 'STUDENT' :
            formType === 'Volunteer Registration' ? 'VOLUNTEER' :
            'ALL';
        const success = await createForm({
            eventId: selectedEventId || eventId,
            title: formTitle,
            questions,
            roleAccess
        });
        if (success) {
            navigate(`/events/${selectedEventId || eventId}/forms`);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50">
            <Sidebar />
            <main className="flex-1 p-8 md:p-12 overflow-y-auto">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Form Builder</h1>
                        <p className="text-slate-500 mt-1 font-medium">Create custom forms for participants and volunteers.</p>
                    </div>
                </header>

                <div className="max-w-4xl mx-auto space-y-8">
                    {!eventId && (
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">Select Event</label>
                            <select
                                value={selectedEventId}
                                onChange={(e) => setSelectedEventId(e.target.value)}
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold"
                            >
                                <option value="">Choose an event</option>
                                {events.map(ev => (
                                    <option key={ev._id} value={ev._id}>{ev.title}</option>
                                ))}
                            </select>
                        </div>
                    )}
                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">Form Title</label>
                        <input
                            type="text"
                            value={formTitle}
                            onChange={(e) => setFormTitle(e.target.value)}
                            className="text-2xl font-bold text-slate-900 border-none bg-slate-50 rounded-2xl px-6 py-4 w-full focus:ring-0"
                        />
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">Form Type</label>
                        <select
                            value={formType}
                            onChange={(e) => setFormType(e.target.value)}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold"
                        >
                            <option>Student Registration</option>
                            <option>Volunteer Registration</option>
                            <option>Attendance</option>
                            <option>Individual Form</option>
                        </select>
                    </div>

                    <div className="space-y-4">
                        {questions.map((q, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex gap-6 items-start"
                            >
                                <div className="flex-1 space-y-4">
                                    <div className="flex gap-4">
                                        <input
                                            type="text"
                                            value={q.label}
                                            onChange={(e) => updateQuestion(i, 'label', e.target.value)}
                                            className="flex-1 font-bold text-slate-800 bg-transparent border-b-2 border-slate-100 focus:border-primary-500 px-1 py-2 focus:outline-none"
                                            placeholder="Question Label"
                                        />
                                        <select
                                            value={q.type}
                                            onChange={(e) => updateQuestion(i, 'type', e.target.value)}
                                            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold"
                                        >
                                            <option value="text">Short Text</option>
                                            <option value="email">Email</option>
                                            <option value="dropdown">Dropdown</option>
                                            <option value="checkbox">Checkbox</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={q.required}
                                                onChange={(e) => updateQuestion(i, 'required', e.target.checked)}
                                                className="w-4 h-4 text-primary-600 rounded"
                                            />
                                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Required</span>
                                        </label>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeQuestion(i)}
                                    className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                                >
                                    🗑️
                                </button>
                            </motion.div>
                        ))}
                    </div>

                    <div className="flex justify-between items-center pt-8">
                        <button
                            onClick={addQuestion}
                            className="bg-white border-2 border-dashed border-slate-200 text-slate-500 hover:border-primary-300 hover:text-primary-600 px-8 py-4 rounded-2xl font-bold transition-all"
                        >
                            + Add Question
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-slate-900 hover:bg-slate-800 text-white px-10 py-4 rounded-2xl font-bold shadow-xl transition-all active:scale-95 disabled:opacity-70"
                        >
                            {loading ? 'Publishing...' : 'Publish Form'}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default FormBuilderPage;
