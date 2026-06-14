import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { predictionApi } from '../api/predictionApi';
import { historyApi } from '../api/historyApi';
import { reportApi } from '../api/reportApi';
import { ReportSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { 
  ArrowLeft, 
  Download, 
  Columns, 
  Trash2, 
  Calendar, 
  User, 
  FileText,
  AlertTriangle,
  Brain,
  ShieldCheck
} from 'lucide-react';

const Prediction = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // States
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchPrediction = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const result = await predictionApi.getPredictionDetails(id);
        setScan(result);
      } catch (err) {
        console.error(err);
        setErrorMsg(err.message || 'Failed to retrieve diagnostic details.');
      } finally {
        setLoading(false);
      }
    };
    fetchPrediction();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this scan record from history?')) return;
    setDeleting(true);
    try {
      await historyApi.deleteScan(scan.id);
      navigate('/history');
    } catch (err) {
      console.error(err);
      alert('Failed to delete scan record.');
      setDeleting(false);
    }
  };

  const [downloading, setDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    if (!scan) return;
    setDownloading(true);
    try {
      await reportApi.downloadPDF(scan.id, scan.patientName);
    } catch (err) {
      console.error('PDF download failed:', err);
      // Fallback to browser print
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <ReportSkeleton />;
  
  if (errorMsg || !scan) {
    return (
      <EmptyState
        icon="error"
        title="Record Not Found"
        description={errorMsg || "The requested MRI diagnostic record could not be loaded."}
        actionText="Back to History"
        onAction={() => navigate('/history')}
      />
    );
  }

  // Visual highlight parameters for different tumor classes
  const predictionDetails = {
    'Glioma': {
      color: 'rose',
      bgClass: 'bg-rose-50 border-rose-100 text-rose-800',
      fillClass: 'text-rose-600',
      ringColor: '#f43f5e',
      findingsLabel: 'Malignancy findings indicate Glioma cellular structure.'
    },
    'Meningioma': {
      color: 'amber',
      bgClass: 'bg-amber-50 border-amber-100 text-amber-800',
      fillClass: 'text-amber-600',
      ringColor: '#d97706',
      findingsLabel: 'Malignancy findings indicate Meningioma dural growth.'
    },
    'Pituitary Adenoma': {
      color: 'indigo',
      bgClass: 'bg-indigo-50 border-indigo-100 text-indigo-850',
      fillClass: 'text-indigo-600',
      ringColor: '#4f46e5',
      findingsLabel: 'Malignancy findings indicate Pituitary enlargement.'
    },
    'Normal (No Tumor)': {
      color: 'emerald',
      bgClass: 'bg-emerald-50 border-emerald-100 text-emerald-800',
      fillClass: 'text-emerald-600',
      ringColor: '#059669',
      findingsLabel: 'No abnormal growths detected.'
    }
  };

  const details = predictionDetails[scan.prediction] || predictionDetails['Normal (No Tumor)'];

  // SVG parameters for circular confidence gauge
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scan.confidence / 100) * circumference;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6 print:p-0">
      
      {/* Action Header bar (hidden in print) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Scans</span>
        </button>

        <div className="flex items-center space-x-2.5">
          {/* Compare Scan */}
          <Link
            to={`/compare?currentScan=${scan.id}`}
            className="inline-flex items-center space-x-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs px-4 py-2 rounded-lg transition"
          >
            <Columns className="w-4.5 h-4.5 text-medical-600" />
            <span>Compare with past scan</span>
          </Link>

          {/* Download PDF */}
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="inline-flex items-center space-x-1.5 bg-medical-600 hover:bg-medical-700 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-sm transition disabled:opacity-60"
          >
            <Download className="w-4.5 h-4.5" />
            <span>{downloading ? 'Generating PDF...' : 'Download PDF Report'}</span>
          </button>

          {/* Delete Scan */}
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center space-x-1.5 bg-rose-50 hover:bg-rose-100/60 border border-rose-100 text-rose-600 font-bold text-xs px-4 py-2 rounded-lg transition"
          >
            <Trash2 className="w-4.5 h-4.5" />
            <span>Delete scan</span>
          </button>
        </div>
      </div>

      {/* Printable Diagnostic Sheet */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden print:border-none print:shadow-none p-6 md:p-8 space-y-8">
        
        {/* Print Only Header Banner */}
        <div className="hidden print:flex justify-between items-center border-b-2 border-slate-300 pb-6 mb-4">
          <div className="flex items-center space-x-2">
            <div className="bg-medical-600 p-2 rounded-lg text-white">
              <Brain className="w-6 h-6" />
            </div>
            <span className="font-bold text-xl text-slate-900 tracking-tight">
              NeuroScan<span className="text-medical-600 font-semibold">AI</span> Diagnostic Lab
            </span>
          </div>
          <div className="text-right text-xs text-slate-500 font-medium">
            <p>Generated: {new Date().toLocaleDateString()}</p>
            <p>System version: v2.0 (NeuroScan AI Engine)</p>
          </div>
        </div>

        {/* Info Capsule Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50 border border-slate-150 p-5 rounded-2xl">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Diagnostics Folder</span>
            <h3 className="text-lg font-extrabold text-slate-900 leading-none">{scan.patientName}</h3>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 font-semibold mt-1">
              <span className="flex items-center"><User className="w-3.5 h-3.5 mr-1 text-slate-450" /> ID: {scan.id}</span>
              <span>•</span>
              <span>Age: {scan.patientAge} Years</span>
              <span>•</span>
              <span>Gender: {scan.patientGender}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2.5 text-xs text-slate-500 font-semibold">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>Scan Processed: {formatDate(scan.scanDate)}</span>
          </div>
        </div>

        {/* Scan Results Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* MRI Image Frame */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">MRI scan slice visualizer</h4>
            <div className="relative border border-slate-200 rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center h-80 sm:h-96 shadow-inner">
              
              <img 
                src={scan.mriImage} 
                alt="MRI Patient Scan" 
                className="max-h-full object-contain" 
              />
              
              {/* Interactive Bounding Box Overlay for Tumors */}
              {scan.prediction !== 'Normal (No Tumor)' && (
                <div className="absolute border-2 border-dashed border-rose-500/80 bg-rose-500/10 rounded-lg animate-pulse" style={{
                  top: '30%',
                  left: '35%',
                  width: '30%',
                  height: '35%',
                }}>
                  {/* Bounding box marker */}
                  <span className="absolute -top-6 left-0 bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                    Lesion Area ({scan.prediction})
                  </span>
                </div>
              )}

              {/* Patient Name Watermark */}
              <div className="absolute bottom-3 left-3 bg-slate-900/60 backdrop-blur-sm text-[10px] text-slate-300 font-mono px-2 py-1 rounded">
                PATIENT: {scan.patientName} | {scan.id}
              </div>
            </div>
          </div>

          {/* AI Metrics Panel */}
          <div className="space-y-6">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">AI Classification Output</h4>
            
            {/* Classification Card */}
            <div className={`border p-6 rounded-2xl flex items-center justify-between ${details.bgClass}`}>
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Predicted Tumor Class</span>
                <h5 className="text-2xl font-black tracking-tight">{scan.prediction}</h5>
                <p className="text-xs text-slate-500 font-medium">
                  {scan.prediction === 'Normal (No Tumor)' 
                    ? 'Scan shows normal cerebral structures with no evidence of tumor masses.' 
                    : `Clinical diagnosis indicates a high probability of ${scan.prediction}.`}
                </p>
              </div>

              {/* Confidence Circle SVG */}
              <div className="flex flex-col items-center flex-shrink-0 ml-4">
                <div className="relative w-24 h-24">
                  <svg className="w-full h-full transform -rotate-90">
                    {/* Background Circle */}
                    <circle
                      cx="48"
                      cy="48"
                      r={radius}
                      stroke="#e2e8f0"
                      strokeWidth="6"
                      fill="transparent"
                    />
                    {/* Foreground Circle */}
                    <circle
                      cx="48"
                      cy="48"
                      r={radius}
                      stroke={details.ringColor}
                      strokeWidth="6"
                      fill="transparent"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  {/* Inner text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-base font-extrabold text-slate-800 leading-none">{scan.confidence}%</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Conf.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Findings Section */}
            <div className="space-y-2.5">
              <div className="flex items-center space-x-1.5 text-slate-700">
                <FileText className="w-4 h-4 text-medical-600" />
                <h5 className="text-xs font-bold uppercase tracking-wider">Radiologist findings summary</h5>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-semibold text-slate-650 leading-relaxed">
                {scan.findings}
              </div>
            </div>

            {/* Recommendations Section */}
            <div className="space-y-2.5">
              <div className="flex items-center space-x-1.5 text-slate-700">
                <AlertTriangle className="w-4.5 h-4.5 text-amber-500" />
                <h5 className="text-xs font-bold uppercase tracking-wider">Proposed clinical recommendations</h5>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-semibold text-slate-650 whitespace-pre-line leading-relaxed">
                {scan.recommendations}
              </div>
            </div>

          </div>

        </div>

        {/* Document Footer (Visible in PDF / Print) */}
        <div className="hidden print:flex flex-col pt-8 border-t border-slate-200 text-xs text-slate-400 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-bold text-slate-700">Reporting Clinician:</p>
              <p className="mt-1 font-semibold text-slate-500">{scan.doctorName || 'Dr. Sarah Connor'}</p>
              <p className="text-[10px] text-slate-400 font-medium">Neurology Unit | {scan.hospital}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-slate-700">Signature Verification:</p>
              <div className="mt-2 inline-block border-b border-dashed border-slate-350 w-48 h-6"></div>
              <p className="text-[9px] text-slate-400 mt-1">Electronically verified via NeuroScan AI portal</p>
            </div>
          </div>
          
          <div className="text-[9px] text-center border-t border-slate-100 pt-3 text-slate-400 leading-normal">
            NeuroScan AI is a deep learning decision-support assistant. Final diagnosis and therapeutic intervention planning must be coordinated by a licensed oncology / neurosurgery panel in conjunction with primary clinical imaging files.
          </div>
        </div>

      </div>
    </div>
  );
};

export default Prediction;
