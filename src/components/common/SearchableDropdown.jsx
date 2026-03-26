import React, { useState, useRef, useEffect } from 'react';
import * as Icons from 'lucide-react';

export default function SearchableDropdown({
    label,
    options,
    labelKey,
    onSelect,
    onCreateNew,
    placeholder = "Search...",
    value = null,
    icon: Icon = Icons.Search
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const wrapperRef = useRef(null);

    // Close when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    const filteredOptions = options.filter(opt =>
        String(opt[labelKey]).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (option) => {
        onSelect(option);
        setIsOpen(false);
        setSearchTerm('');
    };

    return (
        <div className="space-y-2 relative" ref={wrapperRef}>
            {label && <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">{label}</label>}
            
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl py-2.5 px-3.5 text-xs font-semibold text-slate-900 cursor-pointer flex justify-between items-center hover:bg-slate-100 transition-colors"
            >
                <div className="flex items-center space-x-2 truncate">
                    <Icon size={14} className="text-slate-400 shrink-0" />
                    <span className={value ? "text-slate-900" : "text-slate-400"}>
                        {value ? value[labelKey] : placeholder}
                    </span>
                </div>
                <Icons.ChevronDown size={14} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-xl shadow-slate-200/60 overflow-hidden max-h-60 flex flex-col">
                    <div className="p-2 border-b border-slate-50 relative">
                        <Icons.Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            autoFocus
                            type="text"
                            placeholder="Type to search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-50 border-none rounded-lg py-2 pl-9 pr-3 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500/20 outline-none"
                        />
                    </div>
                    
                    <div className="overflow-y-auto flex-1 p-2 space-y-1">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt, i) => (
                                <div
                                    key={i}
                                    onClick={() => handleSelect(opt)}
                                    className="px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer text-xs font-medium text-slate-700 transition-colors"
                                >
                                    {opt[labelKey]}
                                </div>
                            ))
                        ) : (
                            <div className="px-3 py-4 text-center text-xs text-slate-400 font-medium">
                                No results found
                            </div>
                        )}
                    </div>
                    
                    {onCreateNew && (
                        <div 
                            onClick={() => {
                                setIsOpen(false);
                                onCreateNew(searchTerm);
                            }}
                            className="p-2.5 border-t border-slate-50 bg-teal-50/50 hover:bg-teal-50 cursor-pointer flex items-center justify-center space-x-2 text-teal-700 transition-colors"
                        >
                            <Icons.Plus size={14} />
                            <span className="text-[11px] font-semibold uppercase tracking-wide">Add New Option</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
