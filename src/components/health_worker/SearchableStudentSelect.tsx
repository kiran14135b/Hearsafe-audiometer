import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, User, ChevronDown, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

interface Student {
    id: string;
    first_name: string;
    last_name: string;
    class: string;
    section: string;
}

interface SearchableStudentSelectProps {
    students: Student[] | undefined;
    selectedId: string;
    onSelect: (id: string) => void;
    isLoading?: boolean;
}

export function SearchableStudentSelect({ 
    students = [], 
    selectedId, 
    onSelect,
    isLoading 
}: SearchableStudentSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedStudent = useMemo(() => 
        students.find(s => s.id === selectedId), 
    [students, selectedId]);

    const filteredStudents = useMemo(() => {
        if (!searchQuery.trim()) return students;
        const query = searchQuery.toLowerCase();
        return students.filter(s => 
            s.first_name.toLowerCase().includes(query) ||
            s.last_name.toLowerCase().includes(query) ||
            s.class.toLowerCase().includes(query) ||
            s.section.toLowerCase().includes(query) ||
            `${s.first_name} ${s.last_name}`.toLowerCase().includes(query)
        );
    }, [students, searchQuery]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (id: string) => {
        onSelect(id);
        setIsOpen(false);
        setSearchQuery('');
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <label className="text-sm font-semibold text-gray-700 block mb-1.5 flex items-center gap-1.5">
                <User className="w-4 h-4 text-indigo-400" />
                Student
            </label>
            
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                    "w-full flex items-center justify-between rounded-xl border py-3 pl-4 pr-3 text-left transition-all shadow-sm text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none",
                    isOpen ? "border-indigo-400 bg-white ring-2 ring-indigo-100" : "border-gray-200 bg-gray-50 hover:bg-white"
                )}
            >
                <span className={clsx("truncate", !selectedStudent && "text-gray-400")}>
                    {selectedStudent 
                        ? `${selectedStudent.first_name} ${selectedStudent.last_name} (Class ${selectedStudent.class}, Section ${selectedStudent.section})`
                        : "— Choose a student —"}
                </span>
                <ChevronDown className={clsx("w-4 h-4 text-gray-400 transition-transform duration-200", isOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="mt-3 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
                    >
                        <div className="p-2 border-b border-gray-50 flex items-center gap-2 bg-gray-50/50 sticky top-0 z-10">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Search student name, class..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                />
                                {searchQuery && (
                                    <button 
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full text-gray-400"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="overflow-y-auto max-h-60 custom-scrollbar">
                            {isLoading ? (
                                <div className="p-8 text-center">
                                    <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                                    <p className="text-xs text-gray-400 font-medium">Loading students...</p>
                                </div>
                            ) : filteredStudents.length === 0 ? (
                                <div className="p-8 text-center">
                                    <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-2 text-gray-300">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <p className="text-sm font-medium text-gray-900">No students found</p>
                                    <p className="text-xs text-gray-400">Try a different search term</p>
                                </div>
                            ) : (
                                <div className="p-1.5 space-y-0.5">
                                    {filteredStudents.map(s => (
                                        <button
                                            key={s.id}
                                            onClick={() => handleSelect(s.id)}
                                            className={clsx(
                                                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all group",
                                                selectedId === s.id 
                                                    ? "bg-indigo-50 text-indigo-700" 
                                                    : "hover:bg-gray-50 text-gray-700 hover:text-gray-900"
                                            )}
                                        >
                                            <div className={clsx(
                                                "w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm",
                                                selectedId === s.id 
                                                    ? "bg-indigo-500 text-white" 
                                                    : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                                            )}>
                                                {s.first_name[0]}{s.last_name[0]}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold truncate leading-tight">
                                                    {s.first_name} {s.last_name}
                                                </p>
                                                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">
                                                    Class {s.class} · Section {s.section}
                                                </p>
                                            </div>
                                            {selectedId === s.id && (
                                                <Check className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
