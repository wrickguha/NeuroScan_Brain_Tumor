import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { predictionApi } from '../api/predictionApi';
import { UploadCloud, Image, FileText, X, Brain, AlertCircle, Info } from 'lucide-react';

const UploadMRI = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // States
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [patientDetails, setPatientDetails] = useState({
    patientName: '',
    patientAge: '',
    patientGender: 'Male',
    doctorName: user?.name || 'Dr. Sarah Connor',
    hospital: user?.institution || 'Metro General Hospital'
  });
  
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Uploading MRI DICOM slice...');
  const [errorMsg, setErrorMsg] = useState('');

  // Sync doctor defaults if user state loads late
  useEffect(() => {
    if (user) {
      setPatientDetails(prev => ({
        ...prev,
        doctorName: user.name,
        hospital: user.institution
      }));
    }
  }, [user]);

  // Loading text cycles
  useEffect(() => {
    if (!uploading) return;
    
    const textSteps = [
      { prg: 25, txt: 'Uploading MRI DICOM slice...' },
      { prg: 50, txt: 'Initializing neural network layers...' },
      { prg: 75, txt: 'Segmenting brain voxel tissue densities...' },
      { prg: 90, txt: 'Running tumor classification model...' },
      { prg: 98, txt: 'Finalizing diagnosis report...' }
    ];

    const timer = setInterval(() => {
      const currentStep = textSteps.find(step => progress <= step.prg);
      if (currentStep) {
        setLoadingText(currentStep.txt);
      }
    }, 200);

    return () => clearInterval(timer);
  }, [uploading, progress]);

  // Handle Form changes
  const handleInputChange = (e) => {
    setPatientDetails({
      ...patientDetails,
      [e.target.name]: e.target.value
    });
    setErrorMsg('');
  };

  // Drag handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Process and Validate File
  const processFile = (selectedFile) => {
    setErrorMsg('');
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(selectedFile.type)) {
      setErrorMsg('Invalid file format. Please upload a standard MRI slice in JPEG or PNG.');
      return;
    }

    // 10MB limit
    const maxSize = 10 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      setErrorMsg('File exceeds 10MB limit. Please compress your MRI image slice.');
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const clearFile = () => {
    setFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
    }
  };

  // Form submit
  const handleAnalyze = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!file) {
      setErrorMsg('Please upload an MRI image slice to continue.');
      return;
    }
    if (!patientDetails.patientName) {
      setErrorMsg('Please provide a patient name.');
      return;
    }
    if (!patientDetails.patientAge || parseInt(patientDetails.patientAge) <= 0) {
      setErrorMsg('Please provide a valid patient age.');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const scanResult = await predictionApi.uploadScan(
        file, 
        patientDetails, 
        ({ loaded, total }) => {
          const pct = Math.round((loaded / total) * 100);
          setProgress(pct);
        }
      );
      
      // Delay navigation slightly so they see 100% finished
      setTimeout(() => {
        navigate(`/prediction/${scanResult.id}`);
      }, 500);

    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'AI Classification failed. Check connectivity to Flask backend.');
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Informative Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">MRI Diagnostic Workspace</h2>
        <p className="text-xs text-slate-500 font-medium mt-1">Upload patient MRI scans to run AI convolutional classifiers.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
        
        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start space-x-2.5">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span className="text-sm font-medium">{errorMsg}</span>
          </div>
        )}

        {uploading ? (
          /* Processing/Uploading State */
          <div className="py-16 flex flex-col items-center justify-center space-y-6 max-w-md mx-auto text-center">
            
            {/* Spinning Brain Ring */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full border-4 border-slate-100 border-t-medical-600 animate-spin duration-1000"></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <Brain className="w-8 h-8 text-medical-600 animate-pulse" />
              </div>
            </div>

            <div className="space-y-2 w-full">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">Processing Scan</h3>
              <p className="text-xs text-slate-500 font-medium h-4">{loadingText}</p>
              
              {/* Progress Bar */}
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mt-4">
                <div 
                  className="bg-medical-600 h-full rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <span className="text-xs text-slate-400 font-bold block mt-1">{progress}% Complete</span>
            </div>

          </div>
        ) : (
          /* Input Form & Drag Area */
          <form onSubmit={handleAnalyze} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Column 1: Upload Dropzone */}
            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                MRI DICOM / Image Slice
              </label>

              {file ? (
                /* Preview Container */
                <div className="border border-slate-200 rounded-2xl overflow-hidden relative group bg-slate-950 flex items-center justify-center h-80">
                  <img 
                    src={previewUrl} 
                    alt="MRI Slice Preview" 
                    className="max-h-full object-contain" 
                  />
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition duration-150 flex items-center justify-center space-x-3">
                    <div className="bg-slate-900/80 backdrop-blur text-white text-xs px-3 py-1.5 rounded-lg border border-slate-750">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </div>
                    <button
                      type="button"
                      onClick={clearFile}
                      className="bg-rose-600 hover:bg-rose-700 text-white p-2 rounded-lg transition"
                      title="Remove Image"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                /* Dragzone Area */
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current.click()}
                  className={`border-2 border-dashed rounded-2xl h-80 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition duration-150 ${
                    isDragActive 
                      ? 'border-medical-500 bg-medical-50/20' 
                      : 'border-slate-300 hover:border-medical-400 hover:bg-slate-50/50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".png, .jpg, .jpeg"
                    onChange={handleFileChange}
                  />
                  <div className="w-14 h-14 rounded-full bg-slate-50 border border-slate-100 shadow-inner flex items-center justify-center mb-4">
                    <UploadCloud className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 tracking-tight">Drag and drop MRI slice</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">Supports PNG, JPG, or JPEG formats. Recommended resolution 512x512 pixels. Max size 10MB.</p>
                </div>
              )}

              {/* Guidelines helper */}
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3.5 flex items-start space-x-2.5">
                <Info className="w-4 h-4 text-medical-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-500 leading-relaxed">
                  For optimal classification results, upload axial T1-weighted contrast-enhanced or T2-weighted MRI slices where the lesion has visible demarcation.
                </p>
              </div>
            </div>

            {/* Column 2: Patient Metadata Form */}
            <div className="space-y-6 flex flex-col justify-between">
              <div className="space-y-5">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-150 pb-2">
                  Patient & Diagnosis Metadata
                </h3>

                {/* Patient Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Patient Name
                  </label>
                  <input
                    name="patientName"
                    type="text"
                    value={patientDetails.patientName}
                    onChange={handleInputChange}
                    className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 focus:outline-none focus:ring-2 focus:ring-medical-500 text-sm font-medium"
                    placeholder="Enter full name"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Patient Age */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Patient Age (Years)
                    </label>
                    <input
                      name="patientAge"
                      type="number"
                      value={patientDetails.patientAge}
                      onChange={handleInputChange}
                      className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 focus:outline-none focus:ring-2 focus:ring-medical-500 text-sm font-medium"
                      placeholder="e.g. 42"
                    />
                  </div>

                  {/* Patient Gender */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Gender
                    </label>
                    <select
                      name="patientGender"
                      value={patientDetails.patientGender}
                      onChange={handleInputChange}
                      className="block w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-950 focus:outline-none focus:ring-2 focus:ring-medical-500 text-sm font-semibold"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Hospital Defaults (seeded from doctor profile) */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Assigned Doctor
                    </label>
                    <input
                      name="doctorName"
                      type="text"
                      disabled
                      value={patientDetails.doctorName}
                      className="block w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-xs font-semibold cursor-not-allowed"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Institution Location
                    </label>
                    <input
                      name="hospital"
                      type="text"
                      disabled
                      value={patientDetails.hospital}
                      className="block w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-xs font-semibold cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-4 border-t border-slate-150">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center space-x-2 bg-medical-600 hover:bg-medical-700 text-white font-bold px-6 py-3 rounded-lg shadow-sm hover:shadow transition duration-200"
                >
                  <Brain className="w-5 h-5" />
                  <span>Execute Neural Classification</span>
                </button>
              </div>

            </div>

          </form>
        )}

      </div>
    </div>
  );
};

export default UploadMRI;
