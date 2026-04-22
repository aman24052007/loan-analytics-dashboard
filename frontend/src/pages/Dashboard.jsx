import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { UploadCloud, CheckCircle, XCircle, FileText, IndianRupee, ShieldCheck, Lock, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

const COLORS = ['#10B981', '#EF4444']; // Green for approved, Red for rejected

function DashboardApp() {
  const isLoggedIn = !!localStorage.getItem("token");
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      const timer = setTimeout(() => {
        setLocked(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn]);

  const [file, setFile] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [cleaningStats, setCleaningStats] = useState(null);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showCharts, setShowCharts] = useState(false);

  useEffect(() => {
    if (!loading && chartData.length > 0) {
      const timer = setTimeout(() => setShowCharts(true), 50);
      return () => clearTimeout(timer);
    } else {
      setShowCharts(false);
    }
  }, [loading, chartData]);

  const fetchDashboardData = async () => {
    try {
      const dataRes = await axios.get('http://localhost:5000/api/data');
      setChartData(dataRes.data);
      
      const statsRes = await axios.get('http://localhost:5000/api/cleaning-stats');
      setCleaningStats(statsRes.data);
    } catch (err) {
      console.error(err);
      setError(`Backend error: ${err.response?.data?.details || err.message}`);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first");
      return;
    }
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:5000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Data uploaded and processed successfully!');
      setCleaningStats({
        totalUploaded: response.data.totalBefore,
        recordsAfterCleaning: response.data.totalAfter,
        duplicatesRemoved: response.data.duplicatesRemoved
      });
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      setError(`Upload failed: ${err.response?.data?.details || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = chartData.filter(d => filter === 'All' || d.Loan_Status === filter);

  const stats = {
    totalApplications: filteredData.length,
    approved: filteredData.filter(d => d.Loan_Status === 'Approved').length,
    rejected: filteredData.filter(d => d.Loan_Status === 'Rejected').length,
    avgIncome: filteredData.length > 0 ? (filteredData.reduce((acc, curr) => acc + curr.ApplicantIncome, 0) / filteredData.length) : 0,
    avgLoanAmount: filteredData.length > 0 ? (filteredData.reduce((acc, curr) => acc + curr.LoanAmount, 0) / filteredData.length) : 0,
  };

  const topApplicants = [...filteredData]
    .sort((a, b) => b.ApplicantIncome - a.ApplicantIncome)
    .slice(0, 3);

  const pieData = stats.totalApplications > 0 ? [
    { name: 'Approved', value: stats.approved },
    { name: 'Rejected', value: stats.rejected }
  ] : [];

  const glassCard = "bg-white/60 backdrop-blur-xl border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 rounded-3xl p-6 md:p-8";

  return (
    <div className="relative p-4 md:p-8 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-100/40 font-sans">
      <div className={`max-w-7xl mx-auto transition-all duration-700 ease-in-out ${locked ? 'blur-xl pointer-events-none select-none opacity-40 scale-95' : ''}`}>
      
      {/* Premium Hero Section */}
      <header className="mb-12 mt-4 text-center max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-900 to-indigo-700 tracking-tight mb-4">
          Intelligent Loan Analytics
        </h1>
        <p className="text-lg text-slate-500 leading-relaxed font-medium">
          Upload your data, monitor approval pipelines, and gain deep financial insights instantly.
        </p>
      </header>

      {/* Upload Section */}
      <section className={`${glassCard} mb-12 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -z-10 translate-x-1/2 -translate-y-1/2"></div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Upload New Dataset</h2>
          <p className="text-sm text-slate-500 font-medium">Process CSV files with raw loan application records.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <input 
            type="file" 
            accept=".csv" 
            onChange={handleFileChange} 
            className="block w-full max-w-sm text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:font-semibold file:bg-white file:text-blue-700 hover:file:bg-blue-50 file:shadow-sm file:transition-all cursor-pointer bg-white/40 backdrop-blur-sm border border-white/60 rounded-xl"
          />
          <button 
            onClick={handleUpload}
            disabled={loading}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none whitespace-nowrap"
          >
            <UploadCloud className="w-5 h-5" />
            {loading ? 'Processing...' : 'Upload Data'}
          </button>
          <a
            href="http://localhost:5000/download"
            className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 shadow-sm transition-all transform hover:-translate-y-0.5 whitespace-nowrap"
          >
            <Download className="w-5 h-5 text-blue-600" />
            Download Processed Data
          </a>
        </div>
      </section>

      {/* Feature 3 & 4: Data Cleaning Info & Before vs After Records */}
      {cleaningStats && cleaningStats.totalUploaded > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className={glassCard}>
            <h2 className="text-lg font-bold mb-5 text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">🧹 Data Cleaning Summary</h2>
            <ul className="space-y-3 text-sm text-slate-600 font-medium">
              <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-emerald-500"/> Removed duplicate records</li>
              <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-emerald-500"/> Handled missing values</li>
              <li className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-emerald-500"/> Standardized Loan_Status (Y &rarr; Approved, N &rarr; Rejected)</li>
            </ul>
          </div>
          <div className={glassCard}>
            <h2 className="text-lg font-bold mb-5 text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">📊 Before vs After Records</h2>
            <div className="grid grid-cols-3 gap-4 text-center mt-2">
               <div className="p-4 bg-white/50 rounded-2xl shadow-sm border border-white">
                 <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Total</p>
                 <p className="font-black text-2xl text-slate-800">{cleaningStats.totalUploaded}</p>
               </div>
               <div className="p-4 bg-emerald-50/50 rounded-2xl shadow-sm border border-emerald-100">
                 <p className="text-xs text-emerald-600 uppercase tracking-widest font-semibold mb-1">Cleaned</p>
                 <p className="font-black text-2xl text-emerald-600">{cleaningStats.recordsAfterCleaning}</p>
               </div>
               <div className="p-4 bg-rose-50/50 rounded-2xl shadow-sm border border-rose-100">
                 <p className="text-xs text-rose-600 uppercase tracking-widest font-semibold mb-1">Duplicates</p>
                 <p className="font-black text-2xl text-rose-600">{cleaningStats.duplicatesRemoved}</p>
               </div>
            </div>
          </div>
        </section>
      )}

      {error && (
        <div className="bg-rose-50/80 backdrop-blur-sm text-rose-600 p-4 rounded-xl mb-8 border border-rose-200 shadow-sm font-medium flex items-center gap-2">
          <XCircle className="w-5 h-5" /> {error}
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 transition-opacity duration-300">
          <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4 shadow-sm"></div>
          <p className="text-lg text-slate-500 font-bold animate-pulse tracking-wide">Processing data...</p>
        </div>
      )}

      {!loading && chartData.length > 0 && (
        <div className={`transition-all duration-500 ease-in-out transform origin-top ${showCharts ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
          <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-end mt-12 gap-4">
            <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Overview</h2>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <span className="text-sm font-semibold text-slate-500 whitespace-nowrap">Filter Status:</span>
              <select 
                value={filter} 
                onChange={(e) => setFilter(e.target.value)}
                className="bg-white/80 backdrop-blur-md border border-white shadow-sm text-slate-700 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block w-full px-4 py-2.5 font-medium cursor-pointer transition-all hover:bg-white outline-none"
              >
                <option value="All">All Applications</option>
                <option value="Approved">Approved Only</option>
                <option value="Rejected">Rejected Only</option>
              </select>
            </div>
          </div>

          {/* Stats Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className={`${glassCard} !p-5 flex items-center gap-4`}>
              <div className="p-3.5 bg-blue-100/50 text-blue-600 rounded-2xl">
                <FileText className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-0.5">Total Apps</p>
                <p className="text-2xl font-black text-slate-800">{stats.totalApplications}</p>
              </div>
            </div>

            <div className={`${glassCard} !p-5 flex items-center gap-4`}>
              <div className="p-3.5 bg-emerald-100/50 text-emerald-600 rounded-2xl">
                <CheckCircle className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-0.5">Approved</p>
                <p className="text-2xl font-black text-slate-800">{stats.approved}</p>
              </div>
            </div>

            <div className={`${glassCard} !p-5 flex items-center gap-4`}>
              <div className="p-3.5 bg-rose-100/50 text-rose-600 rounded-2xl">
                <XCircle className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-0.5">Rejected</p>
                <p className="text-2xl font-black text-slate-800">{stats.rejected}</p>
              </div>
            </div>

            <div className={`${glassCard} !p-5 flex items-center gap-4`}>
              <div className="p-3.5 bg-amber-100/50 text-amber-600 rounded-2xl">
                <IndianRupee className="w-7 h-7" />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-0.5">Avg Loan</p>
                <p className="text-2xl font-black text-slate-800 truncate">₹{Math.round(stats.avgLoanAmount).toLocaleString()}</p>
              </div>
            </div>
          </section>

          {/* Additional Analytics */}
          <section className={`${glassCard} mb-12 flex flex-col md:flex-row justify-around items-center text-center !p-6 bg-gradient-to-r from-blue-600/5 to-indigo-600/5 border-blue-100/50 gap-6`}>
             <div className="flex-1 md:border-r border-slate-200/50 w-full">
                <p className="text-xs text-blue-600/80 font-bold uppercase tracking-widest mb-1">Average Income</p>
                <p className="text-3xl font-black text-slate-800">₹{Math.round(stats.avgIncome).toLocaleString()}</p>
             </div>
             <div className="flex-1 w-full">
                <p className="text-xs text-blue-600/80 font-bold uppercase tracking-widest mb-1">Approval Ratio</p>
                <p className="text-3xl font-black text-blue-600">
                  {stats.totalApplications > 0 ? ((stats.approved / stats.totalApplications) * 100).toFixed(1) : 0}%
                </p>
             </div>
          </section>

          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight mb-6">Visual Analytics</h2>
          {/* Charts Area */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            <div className={glassCard}>
              <h3 className="text-lg font-bold mb-6 text-slate-800 flex items-center gap-2">Application Status</h3>
              <div className="h-80 w-full text-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="drop-shadow-sm" />
                      ))}
                    </Pie>
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}/>
                    <Legend iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={glassCard}>
              <h3 className="text-lg font-bold mb-6 text-slate-800 flex items-center gap-2">Income vs Loan Amount</h3>
              <div className="h-80 w-full text-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredData.slice(0, 20)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="Loan_ID" tick={{fontSize: 10, fill: '#64748B'}} angle={-45} textAnchor="end" height={60} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="left" orientation="left" stroke="#6366F1" name="Income" axisLine={false} tickLine={false} />
                    <YAxis yAxisId="right" orientation="right" stroke="#10B981" name="Loan" axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#F1F5F9'}} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}/>
                    <Legend iconType="circle" />
                    <Bar yAxisId="left" dataKey="ApplicantIncome" name="Income" fill="#6366F1" radius={[6, 6, 0, 0]} barSize={12} />
                    <Bar yAxisId="right" dataKey="LoanAmount" name="Loan Amount" fill="#10B981" radius={[6, 6, 0, 0]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight mb-6">Top Applicants</h2>
          {/* Feature 2: Top Applicants Section */}
          <section className={`${glassCard} !p-0 overflow-hidden mb-12`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-500">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50/50 border-b border-slate-100">
                  <tr>
                    <th className="px-8 py-5 font-bold tracking-wider">Loan ID</th>
                    <th className="px-8 py-5 font-bold tracking-wider">Applicant Income</th>
                    <th className="px-8 py-5 font-bold tracking-wider">Loan Amount</th>
                    <th className="px-8 py-5 font-bold tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topApplicants.map((app) => (
                    <tr key={app.Loan_ID} className="bg-transparent hover:bg-white/40 transition-colors">
                      <td className="px-8 py-5 font-bold text-slate-800">{app.Loan_ID}</td>
                      <td className="px-8 py-5 font-medium">₹ {app.ApplicantIncome}</td>
                      <td className="px-8 py-5 font-medium">{app.LoanAmount}</td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm ${app.Loan_Status === 'Approved' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-rose-100 text-rose-700 border border-rose-200'}`}>
                          {app.Loan_Status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {topApplicants.length === 0 && (
                     <tr>
                       <td colSpan="4" className="px-8 py-8 text-center text-slate-500 font-medium">No applicants found for the selected filter.</td>
                     </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Ethics & Compliance Section */}
      <section className="bg-gradient-to-br from-blue-900 to-indigo-900 p-8 md:p-10 rounded-3xl shadow-xl text-blue-100 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
        <h2 className="text-2xl font-extrabold text-white mb-8 flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-blue-400" />
          Ethics & Compliance in BFSI
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm leading-relaxed">
          <div>
            <h3 className="font-bold text-white mb-2 tracking-wide text-base">1. Data Privacy & Confidentiality</h3>
            <p className="text-blue-200/80">Financial institutions handle highly sensitive PII. Robust data privacy protocols are required to prevent identity theft and financial fraud.</p>
          </div>
          <div>
            <h3 className="font-bold text-white mb-2 tracking-wide text-base">2. Sensitive Data Minimalization</h3>
            <p className="text-blue-200/80">Our system only stores derived attributes related to loan qualification and strictly avoids retaining unauthorized personal markers.</p>
          </div>
          <div>
            <h3 className="font-bold text-white mb-2 tracking-wide text-base">3. Fair Lending Practices</h3>
            <p className="text-blue-200/80">Decisions must be based solely on financial merit and risk factors. Models must avoid systemic bias to maintain fairness.</p>
          </div>
          <div>
            <h3 className="font-bold text-white mb-2 tracking-wide text-base">4. Regulatory Compliance</h3>
            <p className="text-blue-200/80">Banks must comply with financial regulations. Regular auditing of the data pipeline and reporting is a strict mandate.</p>
          </div>
        </div>
      </section>
      </div>

      {/* Lock Overlay */}
      {locked && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-md">
          <div className="bg-white/80 backdrop-blur-2xl p-10 rounded-[2rem] shadow-2xl border border-white/50 flex flex-col items-center justify-center text-center max-w-md mx-4 transition-all duration-500 animate-in fade-in zoom-in-95">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-full mb-6 shadow-lg shadow-blue-500/30">
              <Lock className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-800 mb-2 tracking-tight">Login Required</h3>
            <p className="text-slate-500 mb-8 font-medium">Unlock full access to detailed metrics, financial charts, and applicant analytics.</p>
            <Link to="/login" className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3.5 px-10 rounded-2xl transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 w-full">
              Login to Continue
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardApp;
