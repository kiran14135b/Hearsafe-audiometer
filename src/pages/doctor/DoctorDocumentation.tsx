import { useState } from 'react';
import {
    FileText,
    Plus,
    Save,
    Download,
    Printer,
    Search,
    Copy,
    Tag,
    Clock,
} from 'lucide-react';
import { motion } from 'framer-motion';

const templates = [
    { id: 'soap', label: 'SOAP Note', icon: FileText, color: 'from-blue-500 to-indigo-600' },
    { id: 'consult', label: 'Consultation Report', icon: FileText, color: 'from-emerald-500 to-teal-600' },
    { id: 'followup', label: 'Follow-up Note', icon: FileText, color: 'from-purple-500 to-violet-600' },
    { id: 'school', label: 'School Letter', icon: FileText, color: 'from-amber-500 to-orange-600' },
    { id: 'referral', label: 'Referral Letter', icon: FileText, color: 'from-rose-500 to-pink-600' },
    { id: 'prescription', label: 'Prescription', icon: FileText, color: 'from-cyan-500 to-blue-600' },
];

const icdCodes = [
    { code: 'H90.3', desc: 'Sensorineural hearing loss, bilateral' },
    { code: 'H91.90', desc: 'Unspecified hearing loss, unspecified ear' },
    { code: 'H65.9', desc: 'Nonsuppurative otitis media' },
    { code: 'Q16.9', desc: 'Congenital malformation of ear' },
    { code: 'H72.90', desc: 'Unspecified perforation of tympanic membrane' },
];

const cptCodes = [
    { code: '92557', desc: 'Comprehensive audiometry evaluation' },
    { code: '92567', desc: 'Tympanometry' },
    { code: '99213', desc: 'Office visit, established patient' },
    { code: '92590', desc: 'Hearing aid examination and selection' },
    { code: '92620', desc: 'Central auditory function evaluation (60 min)' },
];

const soapTemplate = `SUBJECTIVE:
Patient: [Patient Name], Age [X], presenting for [chief complaint].
Parent/Guardian reports: [symptoms, onset, duration, severity].
Associated symptoms: [pain, pressure, discharge, tinnitus, etc.]
Relevant history: [prior ear infections, hearing aids, surgeries]

OBJECTIVE:
Vital signs: BP ___, HR ___, Temp ___
Otoscopic exam:
  - Right ear: [TM appearance, landmarks, light reflex, mobility]
  - Left ear: [TM appearance, landmarks, light reflex, mobility]
Audiometric findings:
  - PTA Right: ___ dB HL | Left: ___ dB HL
  - Configuration: [flat / sloping / notch / rising]
  - SRT Right: ___ | Left: ___
  - WRS Right: ___% | Left: ___%

ASSESSMENT:
1. [Primary diagnosis — ICD-10: H__.__]
2. [Secondary diagnosis if applicable]
Clinical impression: [severity, laterality, probable etiology]

PLAN:
1. [Treatment/management]
2. [Referrals ordered]
3. [Patient/parent counselling provided]
4. Follow-up: [timeframe]
Prescription: [if applicable]

Electronically signed: Dr. [Name], ENT Specialist
Date: [Date]`;

const savedDocs = [
    { id: 1, patient: 'Priya Sharma', type: 'SOAP Note', date: '2026-03-05', icd: 'H90.3', status: 'final' },
    { id: 2, patient: 'Rahul Gupta', type: 'Follow-up Note', date: '2026-03-05', icd: 'H65.9', status: 'final' },
    { id: 3, patient: 'Ravi Kumar', type: 'Referral Letter', date: '2026-03-04', icd: 'H91.90', status: 'draft' },
    { id: 4, patient: 'Meera Nair', type: 'School Letter', date: '2026-02-28', icd: 'H72.90', status: 'final' },
];

export default function DoctorDocumentation() {
    const [activeTemplate, setActiveTemplate] = useState('soap');
    const [noteContent, setNoteContent] = useState(soapTemplate);
    const [selectedICD, setSelectedICD] = useState<string[]>([]);
    const [selectedCPT, setSelectedCPT] = useState<string[]>([]);
    const [icdSearch, setIcdSearch] = useState('');
    const [saved, setSaved] = useState(false);

    const toggleCode = (code: string, _list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>) => {
        setList(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);
    };

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Clinical Documentation</h1>
                    <p className="text-sm text-gray-500 mt-0.5">SOAP notes, referrals, school letters, and prescriptions</p>
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                        <Download className="w-4 h-4 text-blue-500" />Export PDF
                    </button>
                    <button className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition">
                        <Printer className="w-4 h-4 text-gray-500" />Print
                    </button>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Editor column */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Template selector */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <p className="text-sm font-semibold text-gray-700 mb-3">Document Type</p>
                        <div className="flex flex-wrap gap-2">
                            {templates.map(({ id, label, color }) => (
                                <button
                                    key={id}
                                    onClick={() => setActiveTemplate(id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${activeTemplate === id ? `bg-gradient-to-r ${color} text-white border-transparent shadow` : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Patient info bar */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <div className="grid grid-cols-4 gap-3">
                            {[
                                { label: 'Patient', placeholder: 'Select patient...' },
                                { label: 'DOB', placeholder: 'Date of birth' },
                                { label: 'Date', placeholder: '2026-03-05' },
                                { label: 'Clinician', placeholder: 'Dr. Patel' },
                            ].map(({ label, placeholder }) => (
                                <div key={label}>
                                    <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
                                    <input
                                        placeholder={placeholder}
                                        defaultValue={label === 'Date' ? '2026-03-05' : label === 'Clinician' ? 'Dr. Patel' : ''}
                                        className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Note Editor */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                            <h3 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
                                <FileText className="w-4 h-4 text-blue-500" />
                                SOAP Note Editor
                            </h3>
                            <div className="flex items-center gap-2">
                                <button onClick={() => navigator.clipboard.writeText(noteContent)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition" title="Copy">
                                    <Copy className="w-4 h-4" />
                                </button>
                                <span className="text-xs text-gray-400">{noteContent.length} chars</span>
                            </div>
                        </div>
                        <textarea
                            value={noteContent}
                            onChange={(e) => setNoteContent(e.target.value)}
                            rows={20}
                            className="w-full px-5 py-4 text-sm font-mono text-gray-700 bg-gray-50 focus:outline-none focus:bg-white transition resize-none"
                        />
                        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
                            <div className="flex gap-2 text-xs">
                                {['Normal hearing', 'Mild HL', 'Referral ordered', 'HA recommended', 'Follow-up 3 months'].map((tag) => (
                                    <button
                                        key={tag}
                                        onClick={() => setNoteContent(prev => prev + '\n\nADDITIONAL: ' + tag)}
                                        className="px-2 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition"
                                    >
                                        + {tag}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={handleSave}
                                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition"
                            >
                                <Save className="w-4 h-4" />
                                {saved ? '✓ Saved!' : 'Save Note'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right column */}
                <div className="space-y-4">
                    {/* ICD-10 codes */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-gray-700 text-sm flex items-center gap-2"><Tag className="w-4 h-4 text-blue-500" />ICD-10 Codes</h3>
                        </div>
                        <div className="relative mb-2">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                            <input value={icdSearch} onChange={e => setIcdSearch(e.target.value)} placeholder="Search codes..." className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
                        </div>
                        <div className="space-y-1.5 max-h-48 overflow-y-auto">
                            {icdCodes.filter(c => c.code.includes(icdSearch) || c.desc.toLowerCase().includes(icdSearch.toLowerCase())).map(({ code, desc }) => (
                                <label key={code} className="flex items-start gap-2 cursor-pointer p-1.5 rounded-lg hover:bg-gray-50">
                                    <input
                                        type="checkbox"
                                        checked={selectedICD.includes(code)}
                                        onChange={() => toggleCode(code, selectedICD, setSelectedICD)}
                                        className="mt-0.5 rounded text-blue-600"
                                    />
                                    <div>
                                        <p className="text-xs font-bold text-blue-700">{code}</p>
                                        <p className="text-xs text-gray-600">{desc}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* CPT codes */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <h3 className="font-semibold text-gray-700 text-sm mb-2 flex items-center gap-2"><Tag className="w-4 h-4 text-emerald-500" />CPT Codes</h3>
                        <div className="space-y-1.5 max-h-48 overflow-y-auto">
                            {cptCodes.map(({ code, desc }) => (
                                <label key={code} className="flex items-start gap-2 cursor-pointer p-1.5 rounded-lg hover:bg-gray-50">
                                    <input
                                        type="checkbox"
                                        checked={selectedCPT.includes(code)}
                                        onChange={() => toggleCode(code, selectedCPT, setSelectedCPT)}
                                        className="mt-0.5 rounded text-emerald-600"
                                    />
                                    <div>
                                        <p className="text-xs font-bold text-emerald-700">{code}</p>
                                        <p className="text-xs text-gray-600">{desc}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Selected codes summary */}
                    {(selectedICD.length > 0 || selectedCPT.length > 0) && (
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                            <p className="text-xs font-semibold text-blue-700 mb-1">Selected Codes</p>
                            {selectedICD.map(c => <span key={c} className="inline-block text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded mr-1 mb-1">{c}</span>)}
                            {selectedCPT.map(c => <span key={c} className="inline-block text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded mr-1 mb-1">{c}</span>)}
                        </div>
                    )}

                    {/* Saved documents */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                        <h3 className="font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-400" />Recent Docs
                        </h3>
                        <div className="space-y-2">
                            {savedDocs.map((doc) => (
                                <motion.div key={doc.id} whileHover={{ x: 2 }} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                                    <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-semibold text-gray-800 truncate">{doc.patient}</p>
                                        <p className="text-xs text-gray-400">{doc.type} · {doc.date}</p>
                                    </div>
                                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${doc.status === 'final' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                        {doc.status}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                        <button className="w-full mt-2 py-2 text-xs text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition flex items-center justify-center gap-1">
                            <Plus className="w-3 h-3" />New Document
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
