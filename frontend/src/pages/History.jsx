import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { historyApi } from '../api/historyApi';
import Pagination from '../components/history/Pagination';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import { Search, Eye, Trash2, Calendar, FileText, ChevronDown, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

const History = () => {
  const navigate = useNavigate();

  // Search & Pagination States
  const [scans, setScans] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');
  const [loading, setLoading] = useState(true);

  // Debounced search trigger helper
  const [searchQuery, setSearchQuery] = useState('');

  // Sync search input to query with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchQuery);
      setCurrentPage(1); // Reset page on search
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch scans list
  useEffect(() => {
    const fetchScans = async () => {
      setLoading(true);
      try {
        const response = await historyApi.getHistory({
          search,
          sortBy,
          page: currentPage,
          limit: 5
        });
        
        setScans(response.scans);
        setTotalCount(response.totalCount);
        setTotalPages(response.totalPages);
      } catch (err) {
        console.error('Failed to load history scans:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchScans();
  }, [search, sortBy, currentPage]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete the scan record for patient ${name}?`)) return;
    try {
      await historyApi.deleteScan(id);
      
      // If we are deleting the last item on the page, roll back a page
      const updatedCount = totalCount - 1;
      const updatedTotalPages = Math.ceil(updatedCount / 5);
      if (currentPage > updatedTotalPages && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        // Trigger reload
        setSearch(search + ' '); // Slight trigger to run useEffect
        setTimeout(() => setSearch(search.trim()), 50);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete scan record.');
    }
  };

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
      return <span className="px-2.5 py-1 text-xs font-bold bg-rose-50 border border-rose-200 text-rose-700 rounded-full">Glioma</span>;
    } else if (label.includes('meningioma')) {
      return <span className="px-2.5 py-1 text-xs font-bold bg-amber-55 border border-amber-250 text-amber-700 rounded-full">Meningioma</span>;
    } else if (label.includes('pituitary')) {
      return <span className="px-2.5 py-1 text-xs font-bold bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-full">Pituitary</span>;
    } else {
      return <span className="px-2.5 py-1 text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full">Normal</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Scan Database</h2>
        <p className="text-xs text-slate-500 font-medium mt-1">Review, sort, search, and delete previous patient MRI diagnostic entries.</p>
      </div>

      {/* Toolbar filter panel */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4.5 w-4.5 text-slate-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent text-sm font-medium"
            placeholder="Search by Patient Name, ID, or Diagnosis..."
          />
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center space-x-3.5">
          <div className="flex items-center space-x-1.5 text-slate-500 text-xs font-bold uppercase tracking-wider">
            <SlidersHorizontal className="w-4 h-4 text-slate-400" />
            <span>Sort By</span>
          </div>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1); // Reset page on sort
              }}
              className="appearance-none bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-8 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-medical-500 cursor-pointer"
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="name_asc">Patient A-Z</option>
              <option value="name_desc">Patient Z-A</option>
              <option value="confidence_desc">Highest Confidence</option>
              <option value="confidence_asc">Lowest Confidence</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-500">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>

      </div>

      {/* Main Scan History Grid */}
      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : scans.length === 0 ? (
        <EmptyState
          icon="search"
          title="No records match"
          description="Try adjusting your keywords or clearing filters to locate other patient MRI logs."
          actionText="Reset Search"
          onAction={() => {
            setSearchQuery('');
            setSearch('');
          }}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-150">
              
              <thead className="bg-slate-50/80">
                <tr>
                  <th scope="col" className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Patient Details</th>
                  <th scope="col" className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Scan ID</th>
                  <th scope="col" className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Diagnosis Date</th>
                  <th scope="col" className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Prediction</th>
                  <th scope="col" className="px-6 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Confidence</th>
                  <th scope="col" className="relative px-6 py-3.5">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-slate-150">
                {scans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50/40 transition">
                    
                    {/* Patient Name */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg border border-slate-200 overflow-hidden flex-shrink-0 bg-slate-100">
                          <img src={scan.mriImage} alt="Scan Visual" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-850">{scan.patientName}</div>
                          <div className="text-xs text-slate-500 font-medium">
                            {scan.patientAge} Years | {scan.patientGender}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Scan ID */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-mono font-bold text-slate-600">
                      {scan.id}
                    </td>

                    {/* Diagnosis Date */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-semibold">
                      {formatDate(scan.scanDate)}
                    </td>

                    {/* Classification */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getPredictionBadge(scan.prediction)}
                    </td>

                    {/* Confidence */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-slate-700">
                      {scan.confidence}%
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-semibold space-x-3">
                      
                      {/* View details */}
                      <Link 
                        to={`/prediction/${scan.id}`}
                        className="inline-flex items-center space-x-1.5 text-medical-600 hover:text-medical-700 border border-slate-200 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View report</span>
                      </Link>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(scan.id, scan.patientName)}
                        className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-2 rounded-lg transition"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>

                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>

          {/* Pagination Controls Footer */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
            totalCount={totalCount}
            limit={5}
          />

        </div>
      )}

    </div>
  );
};

export default History;
