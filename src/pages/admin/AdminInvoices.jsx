import React, { useEffect, useState } from "react";
import { fetchAllInvoices } from "../../api/admin.api";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";

export default function AdminInvoices() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        fetchAllInvoices()
            .then(data => {
                setInvoices(data);
            })
            .catch((err) => {
                console.error("Admin invoices load error:", err);
                setInvoices([]);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const getStatusStyles = (status) => {
        switch (status) {
            case 'ACCEPTED': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
            case 'DELIVERED': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
            case 'VALIDATED': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
            case 'SENT': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
            case 'SENT_TO_PEPPOL': return 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20';
            case 'REJECTED': return 'bg-rose-500/10 text-rose-600 border-rose-500/20';
            case 'PENDING': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
            default: return 'bg-slate-500/10 text-slate-600 border-slate-500/20';
        }
    };

    const filteredInvoices = filter === 'ALL' 
        ? invoices 
        : invoices.filter(inv => inv.status === filter);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Syncing Ledger...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* Action Bar */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 px-2 mt-4 md:mt-0 relative z-10">
                <div className="space-y-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-indigo-100 shadow-sm self-start leading-none">
                        <Icons.Activity size={12} className="animate-pulse" />
                        <span>Transmission Ledger V12</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Invoices</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Real-time monitoring of B2B e-invoice transmissions across the secure economic zone protocol nodes.</p>
                </div>
                
                <div className="flex items-center space-x-1 sm:space-x-2 bg-white/60 backdrop-blur-xl p-1 rounded-xl shadow-lg shadow-slate-200/40 border border-white/60 self-start lg:self-auto overflow-x-auto no-scrollbar max-w-full">
                    {['ALL', 'SENT', 'VALIDATED', 'SENT_TO_PEPPOL', 'DELIVERED', 'ACCEPTED', 'REJECTED'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 sm:px-4 py-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap uppercase tracking-wider ${
                                filter === f 
                                ? 'bg-slate-900 text-white shadow-sm' 
                                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                            }`}
                        >
                            {f === 'ALL' ? 'All' : f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Repository Card */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-5 md:px-10 py-4 md:py-5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Invoice</th>
                                <th className="hidden lg:table-cell px-8 py-4 md:py-5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">TRNs</th>
                                <th className="px-5 md:px-8 py-4 md:py-5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Total</th>
                                <th className="hidden sm:table-cell px-5 md:px-8 py-4 md:py-5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                                <th className="px-5 md:px-10 py-4 md:py-5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                             <AnimatePresence mode="popLayout">
                                {filteredInvoices.length === 0 ? (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <td colSpan="5" className="px-10 py-32 text-center">
                                            <div className="flex flex-col items-center">
                                                <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-5">
                                                    <Icons.SearchX size={32} />
                                                </div>
                                                <h3 className="text-base font-semibold text-slate-900">No records located</h3>
                                                <p className="text-slate-500 text-xs md:text-sm mt-1">Adjust your filters or initiate a manual transmission.</p>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ) : (
                                    filteredInvoices.map((inv, idx) => (
                                        <motion.tr
                                            key={inv.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 10 }}
                                            transition={{ delay: idx * 0.02 }}
                                            className="group hover:bg-slate-50 transition-colors cursor-pointer"
                                            onClick={() => navigate(`/admin/invoice/${inv.id}`)}
                                        >
                                            <td className="px-5 md:px-10 py-4 md:py-5">
                                                <div className="flex items-center space-x-3 md:space-x-5">
                                                    <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform border-2 border-white shrink-0">
                                                        <Icons.FileStack size={18} />
                                                    </div>
                                                    <div className="truncate">
                                                        <p className="text-xs md:text-sm font-semibold text-slate-900 tracking-tight group-hover:text-indigo-700 transition-colors truncate leading-none">
                                                            #{inv.invoice_number}
                                                        </p>
                                                        <p className="text-[11px] font-medium text-slate-500 mt-1 whitespace-nowrap">Transmitted @ {new Date(inv.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="hidden lg:table-cell px-8 py-4 md:py-5">
                                                <div className="space-y-2">
                                                    <div className="flex items-center space-x-3">
                                                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider w-14 shrink-0">Supplier</span>
                                                        <p className="text-[11px] font-semibold text-slate-700 tracking-tight">{inv.supplier_trn}</p>
                                                    </div>
                                                    <div className="flex items-center space-x-3">
                                                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider w-14 shrink-0">Buyer</span>
                                                        <p className="text-[11px] font-semibold text-slate-500 tracking-tight">{inv.buyer_trn}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 md:px-8 py-4 md:py-5 text-right">
                                                <div className="flex flex-col items-end">
                                                    <div className="flex items-baseline space-x-1">
                                                        <span className="text-[10px] font-semibold text-slate-400 uppercase">AED</span>
                                                        <span className="text-sm md:text-xl font-semibold text-slate-900 tracking-tight tabular-nums leading-none">
                                                            {parseFloat(inv.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                        </span>
                                                    </div>
                                                    <div className="sm:hidden flex items-center space-x-2 mt-4">
                                                        <div className={`w-1.5 h-1.5 rounded-full ${inv.status === 'VALIDATED' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
                                                        <span className="text-[10px] font-semibold uppercase text-slate-500 tracking-wider">{inv.status}</span>
                                                    </div>
                                                    <span className="hidden sm:block text-[11px] font-semibold text-emerald-600 mt-2 whitespace-nowrap">Audit Protocol Verified</span>
                                                </div>
                                            </td>
                                            <td className="hidden sm:table-cell px-5 md:px-8 py-4 md:py-5">
                                                <div className="flex justify-center">
                                                    <span className={`px-3 py-2 rounded-xl text-[11px] font-semibold border uppercase tracking-wider shadow-sm ${getStatusStyles(inv.status)}`}>
                                                        {inv.status}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 md:px-10 py-4 md:py-5 text-right">
                                                <div className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-slate-400 group-hover:text-white group-hover:bg-slate-900 group-hover:border-slate-900 transition-colors shadow-sm active:scale-95 ml-auto">
                                                    <Icons.Eye size={16} />
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
