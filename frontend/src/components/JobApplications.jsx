import { useEffect, useState } from "react";
import { getApplications, createApplication, updateApplication, deleteApplication } from "../api";
import { Plus, Trash2, Building2, Calendar } from "lucide-react";

const STATUS_STYLES = {
  APPLIED: "bg-blue-50 text-blue-700 border-blue-200",
  INTERVIEW: "bg-amber-50 text-amber-700 border-amber-200",
  SELECTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function JobApplications() {
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    company: "",
    position: "",
    status: "APPLIED",
    recruiterName: "",
    recruiterEmail: "",
    interviewDate: "",
  });

  const loadApplications = () => {
    getApplications()
      .then((res) => setApplications(res.data))
      .catch((err) => console.error("Error loading applications:", err));
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createApplication({
        ...form,
        interviewDate: form.interviewDate || null,
      });
      setForm({
        company: "",
        position: "",
        status: "APPLIED",
        recruiterName: "",
        recruiterEmail: "",
        interviewDate: "",
      });
      setShowForm(false);
      loadApplications();
    } catch (err) {
      console.error("Failed to create application:", err);
    }
  };

  const handleStatusChange = async (app, newStatus) => {
    try {
      await updateApplication(app.id, { ...app, status: newStatus });
      loadApplications();
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteApplication(id);
      loadApplications();
    } catch (err) {
      console.error("Failed to delete application:", err);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Job Applications</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
        >
          <Plus className="w-4 h-4" />
          {showForm ? "Cancel" : "Add Application"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <input
            required
            type="text"
            placeholder="Company Name (e.g. Google)"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            required
            type="text"
            placeholder="Position (e.g. Software Engineer)"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="APPLIED">Applied</option>
            <option value="INTERVIEW">Interview</option>
            <option value="SELECTED">Selected</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <input
            type="text"
            placeholder="Recruiter Name (optional)"
            value={form.recruiterName}
            onChange={(e) => setForm({ ...form, recruiterName: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="email"
            placeholder="Recruiter Email (optional)"
            value={form.recruiterEmail}
            onChange={(e) => setForm({ ...form, recruiterEmail: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="date"
            value={form.interviewDate}
            onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition"
            >
              Save Application
            </button>
          </div>
        </form>
      )}

      {applications.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          No job applications yet. Click <strong>+ Add Application</strong> to track your first role.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-slate-800 font-semibold">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    <span>{app.company}</span>
                  </div>
                  <button
                    onClick={() => handleDelete(app.id)}
                    className="text-slate-400 hover:text-rose-600 transition"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-slate-600 mt-1">{app.position}</p>
                {app.interviewDate && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-3">
                    <Calendar className="w-3.5 h-3.5" />
                    Interview: {app.interviewDate}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <select
                  value={app.status}
                  onChange={(e) => handleStatusChange(app, e.target.value)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none ${
                    STATUS_STYLES[app.status] || STATUS_STYLES.APPLIED
                  }`}
                >
                  <option value="APPLIED">APPLIED</option>
                  <option value="INTERVIEW">INTERVIEW</option>
                  <option value="SELECTED">SELECTED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
                {app.atsScore != null && (
                  <span className="text-xs font-semibold text-indigo-600">
                    ATS: {app.atsScore}%
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}