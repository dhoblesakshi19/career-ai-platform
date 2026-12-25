import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import JobApplications from "./components/JobApplications";
import ResumeAnalyzer from "./components/ResumeAnalyzer";
import Auth from "./components/Auth";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [userEmail, setUserEmail] = useState(localStorage.getItem("userEmail"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    setUserEmail(null);
  };

  if (!userEmail) {
    return <Auth onAuthSuccess={(email) => setUserEmail(email)} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-8">
        <div className="flex justify-end items-center gap-4 mb-4">
          <span className="text-xs text-slate-500">{userEmail}</span>
          <button
            onClick={handleLogout}
            className="text-xs font-medium text-rose-600 hover:underline"
          >
            Logout
          </button>
        </div>
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "applications" && <JobApplications />}
        {activeTab === "analyzer" && <ResumeAnalyzer />}
      </main>
    </div>
  );
}