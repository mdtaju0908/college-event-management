import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

const FormFillPage = () => {
  const { formId } = useParams();
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await api.get(`/api/forms/${formId}`);
        setForm(res.data.data);
        setAnswers(res.data.data.questions.map(q => ({ label: q.label, value: q.type === 'checkbox' ? [] : '' })));
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load form');
      } finally {
        setLoading(false);
      }
    };
    fetchForm();
  }, [formId]);

  const updateAnswer = (idx, value) => {
    const newAns = [...answers];
    newAns[idx].value = value;
    setAnswers(newAns);
  };

  const toggleCheckbox = (idx, option) => {
    const newAns = [...answers];
    const arr = newAns[idx].value || [];
    const i = arr.indexOf(option);
    if (i >= 0) arr.splice(i, 1); else arr.push(option);
    newAns[idx].value = arr;
    setAnswers(newAns);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/api/forms/${formId}/submit`, { answers });
      toast.success('Submitted successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-600"></div></div>;
  }

  if (!form) {
    return <div className="flex items-center justify-center h-screen text-slate-500 font-bold">Form not found</div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{form.title}</h1>
          <p className="text-slate-500">{form.description}</p>
        </header>

        <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
          {form.questions.map((q, idx) => (
            <motion.div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200">
              <label className="block font-bold text-slate-800 mb-3">{q.label}</label>
              {q.type === 'text' || q.type === 'email' ? (
                <input
                  type={q.type}
                  value={answers[idx].value}
                  onChange={(e) => updateAnswer(idx, e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl"
                  required={q.required}
                />
              ) : q.type === 'dropdown' ? (
                <select
                  value={answers[idx].value}
                  onChange={(e) => updateAnswer(idx, e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl"
                  required={q.required}
                >
                  <option value="">Select</option>
                  {(q.options || []).map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
                </select>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {(q.options || []).map((opt, i) => (
                    <label key={i} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={(answers[idx].value || []).includes(opt)}
                        onChange={() => toggleCheckbox(idx, opt)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
          <div className="pt-4">
            <button type="submit" className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold">Register Now</button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default FormFillPage;
