import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { historyApi } from '../api/historyApi';
import axiosInstance from '../api/axiosInstance';
import StatCard from '../components/dashboard/StatCard';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { 
  Brain, 
  UploadCloud, 
  Columns, 
  MessageSquare, 
  FileText, 
  ShieldCheck, 
  Calendar,
  ChevronRight,
  TrendingUp,
  User
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scans, setScans] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    glioma: 0,
    meningioma: 0,
    pituitary: 0,
    normal: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Try the dedicated dashboard endpoint first
        let dashStats = null;
        let recentScans = [];
        try {
          const dashResponse = await axiosInstance.get('/dashboard');
          const d = dashResponse.data.data;
          const breakdown = d.prediction_breakdown || {};
          dashStats = {
            total: d.total_scans || 0,
            glioma: breakdown['Glioma'] || 0,
            meningioma: breakdown['Meningioma'] || 0,
            pituitary: breakdown['Pituitary'] || 0,
            normal: breakdown['No Tumor'] || 0,
          };
          recentScans = (d.recent_scans || []);
        } catch {
          // Fallback: compute stats from history list
          const response = await historyApi.getHistory({ limit: 100 });
          const allScans = response.scans || [];
          recentScans = allScans.slice(0, 4);
          dashStats = allScans.reduce(
            (acc, scan) => {
              acc.total++;
              const pred = (scan.prediction || '').toLowerCase();
              if (pred.includes('glioma')) acc.glioma++;
              else if (pred.includes('meningioma')) acc.meningioma++;
              else if (pred.includes('pituitary')) acc.pituitary++;
              else if (pred.includes('normal') || pred.includes('no tumor')) acc.normal++;
              return acc;
            },
            { total: 0, glioma: 0, meningioma: 0, pituitary: 0, normal: 0 }
          );
        }

        setScans(recentScans.slice(0, 4));
        setStats(dashStats);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPredictionBadge = (prediction) => {
    const label = prediction.toLowerCase();
    if (label.includes('glioma')) {
      return <span className="px-2.5 py-1 text-xs font-bold bg-rose-55 hover:bg-rose-100/60 border border-rose-200 text-rose-700 rounded-full">Glioma</span>;
    } else if (label.includes('meningioma')) {
      return <span className="px-2.5 py-1 text-xs font-bold bg-amber-55 hover:bg-amber-100/60 border border-amber-200 text-amber-700 rounded-full">Meningioma</span>;
    } else if (label.includes('pituitary')) {
      return <span className="px-2.5 py-1 text-xs font-bold bg-indigo-55 hover:bg-indigo-100/60 border border-indigo-200 text-indigo-700 rounded-full">Pituitary</span>;
    } else {
      return <span className="px-2.5 py-1 text-xs font-bold bg-emerald-55 hover:bg-emerald-100/60 border border-emerald-200 text-emerald-700 rounded-full">Normal</span>;
    }
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="space-y-8">
      {/* Welcome Banner Section */}
      <div className="bg-gradient-to-r from-medical-800 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Background visual shapes */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end">
          <Brain className="w-64 h-64 text-white" />
        </div>
        
        <div className="relative z-10 space-y-4 max-w-xl">
          <div className="flex items-center space-x-2 text-medical-200 bg-medical-950/40 border border-medical-800/40 px-3 py-1 rounded-full text-xs font-semibold w-fit">
            <Calendar className="w-3.5 h-3.5" />
            <span>{currentDate}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight">
            Welcome back, {user?.name || 'Doctor'}
          </h2>
          <p className="text-slate-350 text-sm md:text-base leading-relaxed font-medium">
            Clinical classification workspace is online. You have access to active diagnostic predictions, patient history folders, and AI neural network assessments.
          </p>
        </div>
      </div>

      {/* Stats Counter Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {loading ? (
          <CardSkeleton count={5} />
        ) : (
          <>
            <StatCard 
              title="Total Scans" 
              value={stats.total} 
              icon={Brain} 
              color="blue"
              description="System uploads"
              trend={<TrendingUp className="w-3.5 h-3.5 inline mr-0.5" />}
            />
            <StatCard 
              title="Gliomas" 
              value={stats.glioma} 
              icon={Brain} 
              color="rose"
              description="Classified cases"
            />
            <StatCard 
              title="Meningiomas" 
              value={stats.meningioma} 
              icon={Brain} 
              color="indigo"
              description="Classified cases"
            />
            <StatCard 
              title="Pituitary Tumors" 
              value={stats.pituitary} 
              icon={Brain} 
              color="teal"
              description="Classified cases"
            />
            <StatCard 
              title="Normal Scans" 
              value={stats.normal} 
              icon={ShieldCheck} 
              color="emerald"
              description="Normal classifications"
            />
          </>
        )}
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns (2/3): Recent Scans Table */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-150 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Scans</h3>
                <p className="text-xs text-slate-500 font-medium">Latest neurological classifications processed by AI</p>
              </div>
              <Link
                to="/history"
                className="inline-flex items-center space-x-1 text-xs font-bold text-medical-600 hover:text-medical-700"
              >
                <span>View All History</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <div className="divide-y divide-slate-100">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="p-6 flex space-x-4 animate-pulse">
                    <div className="w-12 h-12 bg-slate-200 rounded-lg"></div>
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                      <div className="h-3 bg-slate-250 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : scans.length === 0 ? (
              <div className="p-8">
                <EmptyState 
                  icon="database" 
                  title="No scans processed" 
                  description="Begin by uploading an MRI slice in the workspace." 
                  actionText="Upload MRI Scan"
                  onAction={() => navigate('/upload')}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-150">
                  <thead className="bg-slate-50">
                    <tr>
                      <th scope="col" className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Patient Details</th>
                      <th scope="col" className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Upload Date</th>
                      <th scope="col" className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Classification</th>
                      <th scope="col" className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Confidence</th>
                      <th scope="col" className="relative px-6 py-3.5">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-150">
                    {scans.map((scan) => (
                      <tr key={scan.id} className="hover:bg-slate-50/50 transition duration-150">
                        {/* Patient info */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg border border-slate-200 overflow-hidden flex-shrink-0 bg-slate-100">
                              <img src={scan.mriImage} alt="MRI Scan" className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <div className="text-sm font-bold text-slate-800">{scan.patientName}</div>
                              <div className="text-xs text-slate-500 font-medium">{scan.id} | {scan.patientAge} yrs</div>
                            </div>
                          </div>
                        </td>
                        {/* Upload date */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-xs text-slate-500 font-semibold">{formatDate(scan.scanDate)}</span>
                        </td>
                        {/* Prediction */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getPredictionBadge(scan.prediction)}
                        </td>
                        {/* Confidence */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-slate-700">
                          {scan.confidence}%
                        </td>
                        {/* Action link */}
                        <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-bold">
                          <Link 
                            to={`/prediction/${scan.id}`} 
                            className="text-medical-600 hover:text-medical-700 hover:underline inline-flex items-center"
                          >
                            <span>Report Details</span>
                            <ChevronRight className="w-4.5 h-4.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1/3): User Card & Quick Actions */}
        <div className="space-y-6">
          {/* User Profile Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Clinic Logged Practitioner</h3>
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-200 bg-slate-100 flex-shrink-0 flex items-center justify-center">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-6 h-6 text-slate-500" />
                )}
              </div>
              <div>
                <p className="text-base font-bold text-slate-850">{user?.name || 'Dr. Sarah Connor'}</p>
                <p className="text-xs font-medium text-slate-500">{user?.role || 'Radiologist'} | {user?.department || 'Radiology'}</p>
              </div>
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Quick Portal Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              
              {/* Action 1: Upload */}
              <button 
                onClick={() => navigate('/upload')}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-medical-500 hover:bg-medical-50/20 text-center transition group"
              >
                <UploadCloud className="w-6 h-6 text-slate-500 group-hover:text-medical-600 mb-2 transition-colors" />
                <span className="text-xs font-bold text-slate-800">Upload MRI</span>
              </button>

              {/* Action 2: Compare */}
              <button 
                onClick={() => navigate('/compare')}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-medical-500 hover:bg-medical-50/20 text-center transition group"
              >
                <Columns className="w-6 h-6 text-slate-500 group-hover:text-medical-600 mb-2 transition-colors" />
                <span className="text-xs font-bold text-slate-800">Compare scans</span>
              </button>

              {/* Action 3: Chat */}
              <button 
                onClick={() => navigate('/chat-assistant')}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-medical-500 hover:bg-medical-50/20 text-center transition group"
              >
                <MessageSquare className="w-6 h-6 text-slate-500 group-hover:text-medical-600 mb-2 transition-colors" />
                <span className="text-xs font-bold text-slate-800">AI Assistant</span>
              </button>

              {/* Action 4: Reports */}
              <button 
                onClick={() => navigate('/reports')}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-medical-500 hover:bg-medical-50/20 text-center transition group"
              >
                <FileText className="w-6 h-6 text-slate-500 group-hover:text-medical-600 mb-2 transition-colors" />
                <span className="text-xs font-bold text-slate-800">Reports Center</span>
              </button>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
