import React, { useEffect, useState } from "react";
import { fetchFTAReports } from "../../api/tax.api";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";

export default function FTAReports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        fetchFTAReports().then(data => {
            setReports(data);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-400 font-semibold text-xs uppercase tracking-wider animate-pulse">Accessing Federal Archives...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-14">
            {/* Intel Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 px-2 mt-3 md:mt-0 relative z-10">
                <div className="space-y-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-emerald-100 shadow-sm self-start leading-none">
                        <Icons.ShieldCheck size={14} className="animate-pulse" />
                        <span>Official Regulatory Record</span>
                    </div>
                    <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight leading-tight">VAT Reports</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-sm leading-relaxed">Centralized view of reported invoices for VAT compliance monitoring.</p>
                </div>

                <div className="flex bg-white/70 backdrop-blur border border-slate-200/60 p-2 rounded-2xl shadow-sm self-start lg:self-end">
                    <div className="px-5 md:px-7 py-4 md:py-5 bg-emerald-600 rounded-2xl text-white shadow-sm relative overflow-hidden">
                        <div className="relative z-10">
                            <p className="text-[11px] font-medium uppercase tracking-wider opacity-85 leading-none">Global Revenue Hub</p>
                            <p className="text-2xl md:text-3xl font-semibold mt-2 truncate leading-none tracking-tight tabular-nums">
                                <span className="text-[11px] opacity-70 mr-1">AED</span>
                                {reports.reduce((acc, r) => acc + parseFloat(r.total_amount), 0).toLocaleString(undefined, { minimumFractionDigits: 0 })}
                            </p>
                        </div>
                        <Icons.BarChart3 size={64} className="absolute -bottom-5 -right-5 text-white/10 -rotate-6" />
                    </div>
                </div>
            </div>

            {/* Main Registry */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/20">
                                <th className="px-5 md:px-8 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Transmission</th>
                                <th className="hidden lg:table-cell px-5 md:px-8 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Parties Involved</th>
                                <th className="hidden xl:table-cell px-5 md:px-8 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">VAT Value</th>
                                <th className="px-5 md:px-8 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Aggregate</th>
                                <th className="px-5 md:px-8 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Registry</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            <AnimatePresence mode="popLayout">
                                {reports.length === 0 ? (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <td colSpan="5" className="px-8 py-20 text-center text-slate-400 font-semibold text-sm">
                                            No compliance records found in the current period.
                                        </td>
                                    </motion.tr>
                                ) : (
                                    reports.map((r, idx) => (
                                        <motion.tr
                                            key={r.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 10 }}
                                            transition={{ delay: idx * 0.02 }}
                                            className={`group hover:bg-emerald-50/30 transition-all ${r.invoice_id ? "cursor-pointer" : ""}`}
                                            onClick={() => {
                                                if (r.invoice_id) navigate(`/tax/invoice/${r.invoice_id}`);
                                            }}
                                        >
                                             <td className="px-5 md:px-8 py-4">
                                                <div className="flex items-center space-x-3 md:space-x-4">
                                                    <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700 border border-emerald-100 shrink-0 shadow-inner">
                                                        <Icons.ShieldCheck size={16} />
                                                    </div>
                                                    <div className="truncate">
                                                        <p className="text-sm font-semibold text-slate-900 truncate leading-none">TX-{r.invoice_number}</p>
                                                        <p className="text-xs font-medium text-slate-500 mt-1">Official Node Transfer</p>
                                                    </div>
                                                </div>
                                             </td>
                                             <td className="hidden lg:table-cell px-5 md:px-8 py-4 align-top">
                                                <div className="space-y-2.5">
                                                    <div className="flex items-center space-x-3">
                                                       <span className="text-[10px] font-semibold text-slate-400 uppercase w-9 shrink-0">Src</span>
                                                       <span className="text-xs font-medium text-slate-700 truncate">TRN {r.supplier_trn}</span>
                                                    </div>
                                                    <div className="flex items-center space-x-3">
                                                       <span className="text-[10px] font-semibold text-slate-400 uppercase w-9 shrink-0">Dst</span>
                                                       <span className="text-xs font-medium text-slate-700 truncate">TRN {r.buyer_trn}</span>
                                                    </div>
                                                </div>
                                             </td>
                                             <td className="hidden xl:table-cell px-5 md:px-8 py-4 text-right align-top">
                                                <span className="text-sm font-semibold text-emerald-700 tabular-nums">{parseFloat(r.vat_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                             </td>
                                             <td className="px-5 md:px-8 py-4 text-right align-top">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-sm font-semibold text-slate-900 tabular-nums leading-none">
                                                        <span className="text-[10px] opacity-50 mr-1">AED</span>
                                                        {parseFloat(r.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                    </span>
                                                    <span className="lg:hidden text-[10px] font-semibold text-emerald-700/70 uppercase mt-1 tracking-wider leading-none">VAT {parseFloat(r.vat_amount).toLocaleString()}</span>
                                                </div>
                                             </td>
                                             <td className="px-5 md:px-8 py-4 text-right align-top">
                                                <p className="text-xs font-semibold text-slate-900 tabular-nums leading-none">
                                                    {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                </p>
                                                <p className="text-[10px] font-medium text-slate-500 mt-1 leading-none tabular-nums">
                                                    {new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                                                </p>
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
