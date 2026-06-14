import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { historyApi } from '../api/historyApi';
import EmptyState from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import { 
  Columns, 
  ArrowLeftRight, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  Minus,
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

const CompareMRI = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Selected scans IDs
  const currentScanParam = searchParams.get('currentScan') || '';

  // States
  const [allScans, setAllScans] = useState([]);
  const [leftScanId, setLeftScanId] = useState('');
  const [rightScanId, setRightScanId] = useState('');
  const [leftScan, setLeftScan] = useState(null);
  const [rightScan, setRightScan] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load all history scans to populate selectors
  useEffect(() => {
    const fetchAllScans = async () => {
      setLoading(true);
      try {
        const response = await historyApi.getHistory({ limit: 100 });
        const scans = response.scans || [];
        setAllScans(scans);
        
        if (scans.length >= 2) {
          // Pre-select scans
          // If a parameter is passed, set that to the right (current) and the first other scan to the left (previous)
          if (currentScanParam && scans.some(s => s.id === currentScanParam)) {
            setRightScanId(currentScanParam);
            const otherScan = scans.find(s => s.id !== currentScanParam);
            if (otherScan) setLeftScanId(otherScan.id);
          } else {
            // Select default first and second
            setLeftScanId(scans[1]?.id || '');
            setRightScanId(scans[0]?.id || '');
          }
        } else if (scans.length === 1) {
          setLeftScanId(scans[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllScans();
  }, [currentScanParam]);

  // Sync scan details when selections change
  useEffect(() => {
    if (leftScanId) {
      const scan = allScans.find(s => s.id === leftScanId);
      setLeftScan(scan || null);
    } else {
      setLeftScan(null);
    }
  }, [leftScanId, allScans]);

  useEffect(() => {
    if (rightScanId) {
      const scan = allScans.find(s => s.id === rightScanId);
      setRightScan(scan || null);
    } else {
      setRightScan(null);
    }
  }, [rightScanId, allScans]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Compute variance metrics
  const getConfidenceVariance = () => {
    if (!leftScan || !rightScan) return null;
    const diff = parseFloat((rightScan.confidence - leftScan.confidence).toFixed(1));
    return diff;
  };

  const getDiagnosisMatch = () => {
    if (!leftScan || !rightScan) return null;
    return leftScan.prediction === rightScan.prediction;
  };

  if (loading) return <TableSkeleton rows={3} cols={4} />;

  if (allScans.length < 2) {
    return (
      <EmptyState
        icon="database"
        title="Insufficient Scan Records"
        description="The MRI comparison workspace requires at least 2 scan records in the database. Please upload another MRI slice first."
        actionText="Upload MRI Slice"
        onAction={() => navigate('/upload')}
      />
    );
  }

  const confidenceDiff = getConfidenceVariance();
  const diagnosisMatch = getDiagnosisMatch();

  return (
    <div className="space-y-6">
      
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">MRI Comparison Workspace</h2>
        <p className="text-xs text-slate-500 font-medium mt-1">Cross-examine clinical MRI scans and evaluate variance in CNN classification metrics over time.</p>
      </div>

      {/* Selectors Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Selector Left */}
        <div className="w-full sm:w-1/2 flex items-center space-x-3">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Baseline MRI (Left):</label>
          <select
            value={leftScanId}
            onChange={(e) => setLeftScanId(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-medical-500"
          >
            <option value="">Select Baseline Scan</option>
            {allScans
              .filter(s => s.id !== rightScanId)
              .map(scan => (
                <option key={scan.id} value={scan.id}>
                  {scan.patientName} - {scan.id} ({formatDate(scan.scanDate)})
                </option>
              ))}
          </select>
        </div>

        {/* Swap visual indicator */}
        <div className="hidden sm:block text-slate-350 px-2">
          <ArrowLeftRight className="w-5 h-5" />
        </div>

        {/* Selector Right */}
        <div className="w-full sm:w-1/2 flex items-center space-x-3">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Follow-Up MRI (Right):</label>
          <select
            value={rightScanId}
            onChange={(e) => setRightScanId(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-medical-500"
          >
            <option value="">Select Follow-up Scan</option>
            {allScans
              .filter(s => s.id !== leftScanId)
              .map(scan => (
                <option key={scan.id} value={scan.id}>
                  {scan.patientName} - {scan.id} ({formatDate(scan.scanDate)})
                </option>
              ))}
          </select>
        </div>

      </div>

      {/* Side-by-Side MRI Visualizer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Scan Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-start border-b border-slate-150 pb-3">
            <div>
              <span className="bg-slate-100 text-slate-650 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Baseline Scan</span>
              <h3 className="text-base font-bold text-slate-800 mt-1.5">{leftScan?.patientName || 'Loading...'}</h3>
              <p className="text-xs text-slate-400 font-semibold mt-0.5">{leftScan?.id} | {leftScan?.patientAge} yrs</p>
            </div>
            
            <div className="text-right flex items-center space-x-1.5 text-xs text-slate-500 font-semibold">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{formatDate(leftScan?.scanDate)}</span>
            </div>
          </div>

          {leftScan ? (
            <div className="relative border border-slate-200 rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center h-80 shadow-inner">
              <img src={leftScan.mriImage} alt="Baseline MRI" className="max-h-full object-contain" />
              <div className="absolute top-2 left-2 bg-slate-900/60 backdrop-blur-sm text-[10px] font-bold text-slate-200 px-2 py-0.5 rounded">
                CLASSIFICATION: {leftScan.prediction} ({leftScan.confidence}%)
              </div>
            </div>
          ) : (
            <div className="h-80 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400 text-xs font-semibold">
              Please select a baseline scan
            </div>
          )}
        </div>

        {/* Right Scan Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-start border-b border-slate-150 pb-3">
            <div>
              <span className="bg-medical-50 text-medical-700 border border-medical-100 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Follow-up Scan</span>
              <h3 className="text-base font-bold text-slate-800 mt-1.5">{rightScan?.patientName || 'Loading...'}</h3>
              <p className="text-xs text-slate-400 font-semibold mt-0.5">{rightScan?.id} | {rightScan?.patientAge} yrs</p>
            </div>
            
            <div className="text-right flex items-center space-x-1.5 text-xs text-slate-500 font-semibold">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{formatDate(rightScan?.scanDate)}</span>
            </div>
          </div>

          {rightScan ? (
            <div className="relative border border-slate-200 rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center h-80 shadow-inner">
              <img src={rightScan.mriImage} alt="Follow-up MRI" className="max-h-full object-contain" />
              <div className="absolute top-2 left-2 bg-slate-900/60 backdrop-blur-sm text-[10px] font-bold text-slate-200 px-2 py-0.5 rounded">
                CLASSIFICATION: {rightScan.prediction} ({rightScan.confidence}%)
              </div>
            </div>
          ) : (
            <div className="h-80 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400 text-xs font-semibold">
              Please select a follow-up scan
            </div>
          )}
        </div>

      </div>

      {/* Analytical Comparison summary (Visible only when both are loaded) */}
      {leftScan && rightScan && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-150 pb-2.5">
            Diagnostic Variance Analysis
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Metric 1: Diagnosis Convergence */}
            <div className="border border-slate-200 p-5 rounded-xl flex items-start space-x-3.5 bg-slate-50/50">
              <div className={`p-2.5 rounded-lg flex-shrink-0 ${
                diagnosisMatch ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}>
                {diagnosisMatch ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Diagnosis Convergence</span>
                <span className="text-sm font-bold text-slate-800 mt-1 block">
                  {diagnosisMatch ? 'Classifications Match' : 'Classification Divergence'}
                </span>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  {diagnosisMatch 
                    ? `Both scans classify as ${leftScan.prediction}. This indicates consistent tissue properties.` 
                    : `Baseline classified as ${leftScan.prediction}, while follow-up indicates ${rightScan.prediction}. Requires biopsy review.`}
                </p>
              </div>
            </div>

            {/* Metric 2: Softmax Confidence Delta */}
            <div className="border border-slate-200 p-5 rounded-xl flex items-start space-x-3.5 bg-slate-50/50">
              <div className={`p-2.5 rounded-lg flex-shrink-0 ${
                confidenceDiff > 0 
                  ? 'bg-blue-50 text-blue-600' 
                  : confidenceDiff < 0 
                    ? 'bg-amber-55 text-amber-600' 
                    : 'bg-slate-100 text-slate-600'
              }`}>
                {confidenceDiff > 0 ? (
                  <ArrowUpRight className="w-5 h-5" />
                ) : confidenceDiff < 0 ? (
                  <ArrowDownRight className="w-5 h-5" />
                ) : (
                  <Minus className="w-5 h-5" />
                )}
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Softmax Confidence Delta</span>
                <span className="text-sm font-extrabold text-slate-800 mt-1 block">
                  {confidenceDiff > 0 ? `+${confidenceDiff}%` : `${confidenceDiff}%`} variance
                </span>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Confidence levels shifted from {leftScan.confidence}% to {rightScan.confidence}%. Higher confidence indicates more defined features in the input slice.
                </p>
              </div>
            </div>

            {/* Metric 3: Patient Data Summary */}
            <div className="border border-slate-200 p-5 rounded-xl flex items-start space-x-3.5 bg-slate-50/50">
              <div className="p-2.5 rounded-lg flex-shrink-0 bg-indigo-55 text-indigo-600">
                <Columns className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Timeline Interval</span>
                <span className="text-sm font-bold text-slate-800 mt-1 block">
                  {Math.abs(Math.round((new Date(rightScan.scanDate) - new Date(leftScan.scanDate)) / (1000 * 60 * 60 * 24)))} Days
                </span>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  Time delta between diagnostic events. Useful for tracking tumor growth rate or response to chemotherapy/radiation.
                </p>
              </div>
            </div>

          </div>

          {/* Clinical comparison narrative */}
          <div className="bg-slate-50 border border-slate-150 rounded-xl p-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Comparative Clinical Assessment</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm font-semibold text-slate-650 leading-relaxed">
              <div className="space-y-1.5">
                <p className="text-slate-400 text-xs font-bold uppercase">Baseline Findings:</p>
                <p>{leftScan.findings}</p>
              </div>
              <div className="space-y-1.5">
                <p className="text-slate-400 text-xs font-bold uppercase">Follow-Up Findings:</p>
                <p>{rightScan.findings}</p>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default CompareMRI;
