import React, { useEffect, useState } from "react";
import { fetchASPQueue } from "../../api/invoice.api";
import { useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";

export default function ASPDashboard() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");
    const [search, setSearch] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        fetchASPQueue().then(data => {
            setInvoices(data);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-amber-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-amber-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Syncing Validation Queue...</p>
            </div>
        );
    }

    const pendingCount = invoices.filter(i => i.status === "SENT").length;
    const getStatusStyles = (status) => {
        switch (status) {
            case "SENT": return "bg-blue-500/10 text-blue-700 border-blue-500/20";
            case "VALIDATED": return "bg-amber-500/10 text-amber-700 border-amber-500/20";
            case "SENT_TO_PEPPOL": return "bg-indigo-500/10 text-indigo-700 border-indigo-500/20";
            case "DELIVERED": return "bg-emerald-500/10 text-emerald-700 border-emerald-500/20";
            case "ACCEPTED": return "bg-emerald-500/10 text-emerald-700 border-emerald-500/20";
            case "REJECTED": return "bg-rose-500/10 text-rose-700 border-rose-500/20";
            default: return "bg-slate-500/10 text-slate-700 border-slate-500/20";
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case "SENT": return "Awaiting Validation";
            case "VALIDATED": return "Validated";
            case "SENT_TO_PEPPOL": return "Sent Securely";
            case "DELIVERED": return "Delivered";
            case "ACCEPTED": return "Buyer Accepted";
            case "REJECTED": return "Buyer Rejected";
            default: return status || "Unknown";
        }
    };

    const matchesSearch = (inv) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        const invoiceNumber = String(inv.invoice_number || "").toLowerCase();
        const supplierName = String(inv.supplier_details?.company_name || "").toLowerCase();
        const supplierTrn = String(inv.supplier_details?.vat_number || "").toLowerCase();
        return invoiceNumber.includes(q) || supplierName.includes(q) || supplierTrn.includes(q);
    };

    const filteredInvoices = invoices.filter(inv => {
        if (!matchesSearch(inv)) return false;
        if (filter === "ALL") return true;
        return inv.status === filter;
    });

    return (
        <div className="space-y-10 animate-fade-in pb-20">
            {/* Intel Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 px-2 mt-4 md:mt-0 relative z-10">
                <div className="space-y-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-amber-100 shadow-sm self-start leading-none">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></div>
                        <span>Security Protocol Active</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Dashboard</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Accredited Service Provider (ASP) queue for invoice validation and secure exchange.</p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 self-start lg:self-end">
                    <div className="flex items-center space-x-3 bg-white/70 backdrop-blur-sm border border-slate-100 px-4 py-3 rounded-xl shadow-sm">
                        <Icons.Search size={16} className="text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search invoice, supplier, TRN"
                            className="bg-transparent outline-none text-sm font-medium text-slate-700 placeholder:text-slate-400 w-56"
                        />
                    </div>
                    <div className="flex items-center space-x-4 bg-white/70 backdrop-blur-sm border border-slate-100 p-4 rounded-xl shadow-sm group">
                    <div className="text-right">
                        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider leading-none opacity-80">Pending Verification</p>
                        <p className="text-xl font-semibold text-amber-700 mt-2 tabular-nums leading-none tracking-tight">{pendingCount} <span className="text-[11px] text-slate-500 ml-1">Docs</span></p>
                    </div>
                    <div className="w-11 h-11 bg-amber-500 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0 group-hover:scale-105 transition-transform">
                        <Icons.ShieldCheck size={18} />
                    </div>
                </div>
                </div>
            </div>

            <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl shadow-inner overflow-x-auto no-scrollbar scroll-smooth self-start">
                {["ALL", "SENT", "VALIDATED", "SENT_TO_PEPPOL", "DELIVERED", "ACCEPTED", "REJECTED"].map((f) => (
                    <button
                        key={f}
                        type="button"
                        onClick={() => setFilter(f)}
                        className={`px-3.5 py-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap uppercase tracking-wider leading-none cursor-pointer select-none ${
                            filter === f
                                ? "bg-white text-amber-700 shadow-sm"
                                : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                        }`}
                    >
                        {f === "SENT_TO_PEPPOL" ? "SENT-PEPPOL" : f}
                    </button>
                ))}
            </div>

            {/* Queue Registry */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/20">
                                <th className="px-6 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Invoice</th>
                                <th className="hidden lg:table-cell px-6 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Supplier Hub</th>
                                <th className="hidden xl:table-cell px-6 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Ingestion</th>
                                <th className="px-6 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Value</th>
                                <th className="px-6 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Protocol</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredInvoices.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-10 py-20 text-center">
                                        <div className="flex flex-col items-center">
                                            <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-5">
                                                <Icons.ShieldX size={30} />
                                            </div>
                                            <h3 className="text-base font-semibold text-slate-900 leading-none">No matches</h3>
                                            <p className="text-slate-500 text-sm mt-2">Try a different search or filter.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredInvoices.map((inv) => (
                                    <tr
                                        key={inv.id}
                                        className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                                        onClick={() => navigate(`/asp/validate/${inv.id}`)}
                                    >
                                        <td className="px-6 md:px-12 py-4">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center text-amber-700 shadow-inner border border-amber-100/60 group-hover:bg-amber-100 shrink-0">
                                                    <Icons.Zap size={18} />
                                                </div>
                                                <div className="truncate">
                                                    <p className="text-sm font-semibold text-slate-900 group-hover:text-amber-700 transition-colors truncate leading-none">
                                                        DOC-{inv.invoice_number}
                                                    </p>
                                                    <p className="text-[11px] font-medium text-slate-500 mt-1 truncate opacity-90">{getStatusLabel(inv.status)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="hidden lg:table-cell px-6 md:px-10 py-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-slate-100 rounded-lg text-slate-500 shrink-0 shadow-sm">
                                                    <Icons.Activity size={14} />
                                                </div>
                                                <p className="text-sm font-semibold text-slate-700 truncate">TRN: {inv.supplier_details?.vat_number}</p>
                                            </div>
                                        </td>
                                        <td className="hidden xl:table-cell px-6 md:px-10 py-4">
                                            <p className="text-sm font-medium text-slate-600 font-mono opacity-90">
                                                {new Date(inv.invoice_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                            </p>
                                        </td>
                                        <td className="px-6 md:px-10 py-4 text-right">
                                            <div className="flex flex-col items-end">
                                                <span className="text-sm md:text-base font-semibold text-slate-900 tracking-tight tabular-nums leading-none">
                                                    <span className="text-[11px] opacity-60 mr-1">AED</span>
                                                    {parseFloat(inv.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                </span>
                                                <span className="lg:hidden text-[10px] font-semibold text-amber-700 uppercase mt-2 tracking-wider opacity-80">VAT Core</span>
                                            </div>
                                        </td>
                                        <td className="px-6 md:px-12 py-4 text-right">
                                            <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                                                <span className={`px-3 py-2 rounded-xl text-[11px] font-semibold border uppercase tracking-wider leading-none ${getStatusStyles(inv.status)}`}>
                                                    {inv.status}
                                                </span>
                                                <button className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[11px] font-semibold uppercase tracking-wider hover:bg-amber-600 transition-colors shadow-sm active:scale-[0.99] group-hover:shadow-amber-100 leading-none">
                                                    {inv.status === "SENT" ? "Validate" : "View"}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
