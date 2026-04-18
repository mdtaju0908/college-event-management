import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const FormResponsesPage = () => {
  const { formId } = useParams();
  const [form, setForm] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [formRes, respRes] = await Promise.all([
          api.get(`/api/forms/${formId}`),
          api.get(`/api/forms/${formId}/responses`)
        ]);
        setForm(formRes.data.data);
        setResponses(respRes.data.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load responses');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [formId]);

  if (loading) {
    return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 p-8 md:p-12 overflow-y-auto">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Responses</h1>
            <p className="text-slate-500">{form?.title}</p>
          </div>
          <div className="flex gap-3">
            <a href={`/api/forms/${formId}/export/excel`} className="px-5 py-3 bg-slate-900 text-white rounded-xl font-bold">Export Excel</a>
            <a href={`/api/forms/${formId}/export/pdf`} className="px-5 py-3 bg-slate-900 text-white rounded-xl font-bold">Export PDF</a>
          </div>
        </header>

        {responses.length === 0 ? (
          <div className="bg-white rounded-[2rem] p-16 text-center border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-2">No responses yet</h2>
            <p className="text-slate-500">Share the public form link to start collecting responses.</p>
          </div>
        ) : (
          <div className="bg-white rounded-[2rem] border border-slate-100 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-sm font-semibold uppercase tracking-wider">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  {form.questions.map((q, i) => (
                    <th key={i} className="p-4">{q.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {responses.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50">
                    <td className="p-4">{r.userId?.name || '-'}</td>
                    <td className="p-4">{r.userId?.email || '-'}</td>
                    {form.questions.map((q, i) => {
                      const ans = r.answers?.find(a => a.label === q.label);
                      const val = Array.isArray(ans?.value) ? ans.value.join(', ') : (ans?.value ?? '');
                      return <td key={i} className="p-4">{val}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default FormResponsesPage;
