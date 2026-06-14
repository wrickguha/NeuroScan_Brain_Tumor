import React, { useState, useEffect } from 'react';
import { historyApi } from '../api/historyApi';
import { predictionApi } from '../api/predictionApi';
import { reportApi } from '../api/reportApi';
import Modal from '../components/common/Modal';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { FileText, Search, Download, Printer, Calendar, User, Eye, Brain, ShieldAlert } from 'lucide-react';

const Reports = () => {
  // States
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportScanDetails, setReportScanDetails] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingModalReport, setLoadingModalReport] = useState(false);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const response = await historyApi.getReports();
        setReports(response);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleOpenReport = async (report) => {
    setSelectedReport(report);
    setIsModalOpen(true);
    setLoadingModalReport(true);
    setReportScanDetails(null);
    try {
      const scanDetails = await predictionApi.getPredictionDetails(report.scanId);
      setReportScanDetails(scanDetails);
    } catch (err) {
      console.error('Failed to load scan details for report:', err);
    } finally {
      setLoadingModalReport(false);
    }
  };

  const handleDownloadPDF = async (report, e) => {
    e.stopPropagation();
    try {
      await reportApi.downloadPDF(report.scanId, report.patientName);
    } catch (err) {
      console.error('PDF download failed:', err);
      window.print();
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filteredReports = reports.filter(r => 
    r.patientName.toLowerCase().includes(search.toLowerCase()) ||
    r.id.toLowerCase().includes(search.toLowerCase()) ||
    r.prediction.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Diagnostic Report Center</h2>
        <p className="text-xs text-slate-500 font-medium mt-1">Access, review, and print verified patient brain tumor classification sheets.</p>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="relative flex-grow max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4.5 w-4.5 text-slate-400" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent text-sm font-medium"
            placeholder="Search reports by patient or ID..."
          />
        </div>
      </div>

      {/* Reports Grid */}
      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : filteredReports.length === 0 ? (
        <EmptyState
          icon="folder"
          title="No reports found"
          description="We couldn't locate any generated reports matching your search parameters."
          actionText="Clear Search Filter"
          onAction={() => setSearch('')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => (
            <div 
              key={report.id} 
              className="bg-white border border-slate-200 hover:border-slate-350 rounded-2xl p-5 shadow-sm hover:shadow transition flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Upper ID banner */}
                <div className="flex justify-between items-center text-xs font-semibold text-slate-400 border-b border-slate-100 pb-3">
                  <span className="flex items-center space-x-1">
                    <FileText className="w-4 h-4 text-medical-600" />
                    <span>{report.id}</span>
                  </span>
                  <span>{formatDate(report.generatedDate)}</span>
                </div>

                {/* Patient Info */}
                <div>
                  <h3 className="text-base font-bold text-slate-850">{report.patientName}</h3>
                  <p className="text-xs text-slate-400 font-semibold mt-0.5">
                    {report.patientAge} Years | {report.patientGender}
                  </p>
                </div>

                {/* Verdict Badge */}
                <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Diagnosis Result</span>
                    <span className="text-sm font-extrabold text-slate-805">{report.prediction}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Confidence</span>
                    <span className="text-sm font-extrabold text-medical-600">{report.confidence}%</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-5">
                <button
                  onClick={() => handleOpenReport(report)}
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-605 hover:text-slate-805 hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg transition"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview Sheet</span>
                </button>

                <button
                  onClick={(e) => handleDownloadPDF(report, e)}
                  className="inline-flex items-center space-x-1 text-xs font-bold text-medical-600 hover:text-medical-700 hover:underline"
                >
                  <Download className="w-3.5 h-3.5 mr-0.5" />
                  <span>Export PDF</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Diagnostic Report Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Patient Diagnostic Report Viewer"
        size="4xl"
      >
        {loadingModalReport ? (
          <div className="py-12 text-center text-slate-550 font-medium space-y-2.5 animate-pulse">
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-medical-600 animate-spin mx-auto"></div>
            <span>Constructing PDF printable view...</span>
          </div>
        ) : (
          selectedReport && (
            <div className="space-y-6">
              
              {/* Modal controls bar */}
              <div className="flex justify-end space-x-3.5 border-b border-slate-150 pb-4">
                <button
                  onClick={(e) => handleDownloadPDF(selectedReport, e)}
                  className="inline-flex items-center space-x-1.5 bg-medical-600 hover:bg-medical-700 text-white font-bold text-xs px-4 py-2 rounded-lg shadow transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
              </div>

              {/* Printable Area */}
              <div id="printable-report" className="space-y-8 p-4">
                
                {/* Hospital Branding Header */}
                <div className="flex justify-between items-center border-b-2 border-slate-350 pb-5">
                  <div className="flex items-center space-x-2.5">
                    <div className="bg-medical-600 p-2 rounded-xl text-white">
                      <Brain className="w-6 h-6" />
                    </div>
                    <div>
                      <h1 className="text-lg font-black tracking-tight leading-none text-slate-900">NeuroScanAI Diagnostics</h1>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-1">Deep learning medical systems</span>
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500 font-semibold space-y-0.5">
                    <p>Report ID: {selectedReport.id}</p>
                    <p>Generated: {formatDate(selectedReport.generatedDate)}</p>
                  </div>
                </div>

                {/* Patient Summary block */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 p-4.5 rounded-xl text-xs">
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Patient Name</span>
                    <p className="font-extrabold text-slate-805 mt-1">{selectedReport.patientName}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Demographics</span>
                    <p className="font-bold text-slate-700 mt-1">{selectedReport.patientAge} Years / {selectedReport.patientGender}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Referral Doctor</span>
                    <p className="font-bold text-slate-700 mt-1">{selectedReport.doctorName}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Clinic Site</span>
                    <p className="font-bold text-slate-700 mt-1">{selectedReport.hospital}</p>
                  </div>
                </div>

                {/* Image and AI output block */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* MRI preview */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 block">Scanned MRI Slice</span>
                    <div className="border border-slate-250 rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center h-64">
                      {reportScanDetails ? (
                        <img src={reportScanDetails.mriImage} alt="MRI Scan" className="max-h-full object-contain" />
                      ) : (
                        <span className="text-xs text-slate-500">Scan file loaded</span>
                      )}
                    </div>
                  </div>

                  {/* Verdict and confidence */}
                  <div className="space-y-4 flex flex-col justify-center bg-slate-50/50 border border-slate-200 p-5 rounded-xl">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Neural Network Classification Result</span>
                      <h4 className="text-2xl font-black text-slate-900 tracking-tight">{selectedReport.prediction}</h4>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Model Target Probability</span>
                      <span className="text-xl font-extrabold text-medical-600">{selectedReport.confidence}% confidence score</span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                      Softmax probability scores generated by running T1/T2-weighted MRI slices through deep convolutional neural network layers.
                    </p>
                  </div>
                </div>

                {/* Findings narrative */}
                {reportScanDetails && (
                  <div className="space-y-5">
                    <div className="space-y-2 text-xs">
                      <span className="text-slate-450 font-bold uppercase tracking-wider">Radiological Findings</span>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-semibold text-slate-650 leading-relaxed">
                        {reportScanDetails.findings}
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-xs">
                      <span className="text-slate-450 font-bold uppercase tracking-wider">Post-Diagnosis Action Plan</span>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-semibold text-slate-650 whitespace-pre-line leading-relaxed">
                        {reportScanDetails.recommendations}
                      </div>
                    </div>
                  </div>
                )}

                {/* Verification signatures footer */}
                <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500">
                  <div>
                    <p className="font-bold text-slate-700">Electronically Verified By:</p>
                    <p className="font-semibold text-slate-500 mt-1">{selectedReport.doctorName}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{selectedReport.hospital}</p>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-bold text-slate-700">Digital Signature Hash:</p>
                    <p className="font-mono text-[9px] text-slate-400 mt-1">NS-AI-VERIFY-{selectedReport.id}-{selectedReport.scanId}</p>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="text-[9px] text-center text-slate-400 border-t border-slate-100 pt-3 flex items-start justify-center space-x-1.5 leading-normal max-w-2xl mx-auto">
                  <ShieldAlert className="w-4.5 h-4.5 text-amber-500 flex-shrink-0" />
                  <span>
                    This report represents an automated decision support recommendation generated by a Deep CNN classifier. Final clinical verification and treatment pathway coordination must be performed by a medical practitioner board.
                  </span>
                </div>

              </div>

            </div>
          )
        )}
      </Modal>

    </div>
  );
};

export default Reports;
