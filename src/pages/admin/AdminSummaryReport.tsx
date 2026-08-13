import { useState, useMemo } from 'react';
import { 
    Download, Filter, ChevronRight, School, 
    Calendar, MoreVertical, Eye, FileText 
} from 'lucide-react';
import { useAdminSummaryReport } from '../../hooks/admin/useAdminSummaryReport';

export default function AdminSummaryReport() {
    const { data: summary = [], isLoading } = useAdminSummaryReport();
    const [selectedSchool, setSelectedSchool] = useState<string>('All');
    const [selectedYear, setSelectedYear] = useState<string>('2025-2026');

    // Extract unique schools and years for filters
    const schools = useMemo(() => ['All', ...new Set(summary.map(s => s.schoolName))].sort(), [summary]);
    const years = useMemo(() => [...new Set(summary.map(s => s.academicYear))].sort().reverse(), [summary]);

    // Filtered data
    const filteredData = useMemo(() => {
        return summary.filter(row => {
            const matchesSchool = selectedSchool === 'All' || row.schoolName === selectedSchool;
            const matchesYear = selectedYear === 'All' || row.academicYear === selectedYear;
            return matchesSchool && matchesYear;
        });
    }, [summary, selectedSchool, selectedYear]);

    const exportCSV = () => {
        const headers = ['School', 'Academic Year', 'Class', 'Normal', 'Mild', 'Moderate', 'Severe', 'Profound', 'Total'];
        const rows = filteredData.map(r => [
            r.schoolName, r.academicYear, r.className,
            r.normal, r.mild, r.moderate, r.severe, r.profound, r.total
        ]);
        const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `school-summary-${selectedSchool}-${selectedYear}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">School Summary Report</h1>
                    <p className="text-sm text-gray-500 mt-1">Aggregated health status distribution across schools and years.</p>
                </div>
                <button 
                    onClick={exportCSV}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition shadow-sm"
                >
                    <Download className="w-4 h-4" /> Export Report
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                    <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wider">School Selector</label>
                    <div className="relative">
                        <School className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        <select 
                            value={selectedSchool}
                            onChange={(e) => setSelectedSchool(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
                        >
                            {schools.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 rotate-90 pointer-events-none" />
                    </div>
                </div>

                <div className="flex-1 min-w-[200px]">
                    <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wider">Academic Year Selector</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        <select 
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none"
                        >
                            <option value="All">All Years</option>
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                        <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 rotate-90 pointer-events-none" />
                    </div>
                </div>

                <button className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition flex items-center gap-2 text-sm font-semibold">
                    <Filter className="w-4 h-4" /> Reset
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="px-6 py-4 font-semibold text-gray-600">School</th>
                                <th className="px-4 py-4 font-semibold text-gray-600">Academic Year</th>
                                <th className="px-4 py-4 font-semibold text-gray-600">Class</th>
                                <th className="px-4 py-4 font-semibold text-emerald-600">Normal</th>
                                <th className="px-4 py-4 font-semibold text-amber-500">Mild</th>
                                <th className="px-4 py-4 font-semibold text-orange-500">Moderate</th>
                                <th className="px-4 py-4 font-semibold text-red-500">Severe</th>
                                <th className="px-4 py-4 font-semibold text-purple-600">Profound</th>
                                <th className="px-4 py-4 font-semibold text-gray-900 border-l border-gray-50 pl-6">Total</th>
                                <th className="px-6 py-4 font-semibold text-gray-600 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={10} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-full"></div></td>
                                    </tr>
                                ))
                            ) : filteredData.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="px-6 py-12 text-center text-gray-400 italic">No summary data found for the selected filters.</td>
                                </tr>
                            ) : (
                                filteredData.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4 font-medium text-gray-900">{row.schoolName}</td>
                                        <td className="px-4 py-4 text-gray-600">{row.academicYear}</td>
                                        <td className="px-4 py-4 text-gray-600">
                                            <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-tighter">
                                                {row.className}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                <span className="font-semibold text-gray-700">{row.normal}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 font-medium text-gray-700">{row.mild}</td>
                                        <td className="px-4 py-4 font-medium text-gray-700">{row.moderate}</td>
                                        <td className="px-4 py-4 font-medium text-gray-700">{row.severe}</td>
                                        <td className="px-4 py-4 font-medium text-gray-700">{row.profound}</td>
                                        <td className="px-4 py-4 border-l border-gray-50 pl-6">
                                            <span className="text-lg font-bold text-gray-900 tracking-tight">{row.total}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition" title="View Details">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition" title="View History">
                                                    <FileText className="w-4 h-4" />
                                                </button>
                                                <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition">
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        {!isLoading && filteredData.length > 0 && (
                            <tfoot className="bg-gray-50/80 font-bold border-t border-gray-100">
                                <tr>
                                    <td colSpan={3} className="px-6 py-4 text-gray-900 border-r border-gray-100">GRAND TOTAL</td>
                                    <td className="px-4 py-4 text-emerald-600 font-black">{filteredData.reduce((a, b) => a + b.normal, 0)}</td>
                                    <td className="px-4 py-4 text-amber-600 font-black">{filteredData.reduce((a, b) => a + b.mild, 0)}</td>
                                    <td className="px-4 py-4 text-orange-600 font-black">{filteredData.reduce((a, b) => a + b.moderate, 0)}</td>
                                    <td className="px-4 py-4 text-red-600 font-black">{filteredData.reduce((a, b) => a + b.severe, 0)}</td>
                                    <td className="px-4 py-4 text-purple-600 font-black">{filteredData.reduce((a, b) => a + b.profound, 0)}</td>
                                    <td className="px-4 py-4 border-l border-gray-100 pl-6 text-xl text-gray-900 underline decoration-indigo-500 decoration-4 underline-offset-4">
                                        {filteredData.reduce((a, b) => a + b.total, 0)}
                                    </td>
                                    <td className="px-6 py-4"></td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            </div>
        </div>
    );
}
