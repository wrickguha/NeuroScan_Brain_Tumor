import React from 'react';
import { Brain, Cpu, Database, TrendingUp, Info } from 'lucide-react';

const About = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Banner Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center space-x-1 bg-medical-50 border border-medical-100 text-medical-700 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase">
            <Info className="w-4 h-4 text-medical-600" />
            <span>Academic Research Project</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            AI-Powered Brain Tumor Detection & Classification
          </h1>
          <p className="text-base text-slate-500 max-w-xl mx-auto leading-relaxed">
            Developing computer-aided diagnosis decision platforms to enhance radiologist accuracy and diagnostic throughput.
          </p>
        </div>

        {/* Project Overview */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight border-b border-slate-150 pb-2">
            Project Objective & Background
          </h2>
          <p className="text-sm text-slate-550 leading-relaxed">
            Identifying brain tumors in magnetic resonance imaging (MRI) is a critical procedure that is heavily dependent on the clinical expertise of radiologists. Manual slice examination can be time-intensive and susceptible to observational fatigue. 
          </p>
          <p className="text-sm text-slate-550 leading-relaxed">
            As part of an <strong>MCA Major Project</strong>, this software provides a clinician-centric portal which segments and classifies three major intracranial tumor types (Glioma, Meningioma, and Pituitary tumors) using a Convolutional Neural Network (CNN) pipeline. By serving as an assistant observer, it flags malignancy features, computes confidence values, and expedites the preparation of clinical reports.
          </p>
        </div>

        {/* Core Tech Stack Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: CNN */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-805 tracking-tight">Model Architecture</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Convolutional Neural Network (CNN) built on ResNet/VGG feature extractors, optimizing local voxel convolutions for tumor density classification.
            </p>
          </div>

          {/* Card 2: Training Data */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-805 tracking-tight">Training Databases</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Trained on extensive clinical datasets (including Figshare and BraTS repositories) consisting of contrast-enhanced axial slice scans.
            </p>
          </div>

          {/* Card 3: Metrics */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-805 tracking-tight">Analytical Performance</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Achieved 96.8% overall validation accuracy with minimized false-negative rates in classifying healthy tissues from meningioma.
            </p>
          </div>

        </div>

        {/* Classifier Details Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-150 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">CNN Tumor Target Reference</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-150">
              <thead className="bg-slate-50/50 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-3.5">Intracranial Tumor</th>
                  <th scope="col" className="px-6 py-3.5">Typical MRI Features</th>
                  <th scope="col" className="px-6 py-3.5">AI Target Segment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 text-xs font-semibold text-slate-650 bg-white">
                <tr>
                  <td className="px-6 py-4 font-bold text-rose-700 whitespace-nowrap">Glioma</td>
                  <td className="px-6 py-4">Intra-axial lesion, infiltrative borders, vasogenic edema.</td>
                  <td className="px-6 py-4">Cerebral hemisphere white matter.</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-amber-700 whitespace-nowrap">Meningioma</td>
                  <td className="px-6 py-4">Extra-axial mass, dural tail enhancement, sharp margins.</td>
                  <td className="px-6 py-4">Parasagittal convexities / skull base.</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-indigo-700 whitespace-nowrap">Pituitary Adenoma</td>
                  <td className="px-6 py-4">Sellar-based mass, optic chiasm displacement.</td>
                  <td className="px-6 py-4">Sella turcica / pituitary stalk.</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-emerald-700 whitespace-nowrap">Normal Tissue</td>
                  <td className="px-6 py-4">Symmetrical structures, clear ventricles, no enhancements.</td>
                  <td className="px-6 py-4">Healthy cerebral voxels.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default About;
