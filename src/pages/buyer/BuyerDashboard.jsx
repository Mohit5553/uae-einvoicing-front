import React, { useEffect, useState } from "react";
import { fetchBuyerInvoices } from "../../api/invoice.api";
import { useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";

export default function BuyerDashboard() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        fetchBuyerInvoices().then(data => {
            setInvoices(data);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Filtering Inbox...</p>
            </div>
        );
    }

    const isPending = (status) => ["VALIDATED", "DELIVERED"].includes(status);
    const pendingCount = invoices.filter(i => isPending(i.status)).length;
    const acceptedCount = invoices.filter(i => i.status === "ACCEPTED").length;
    const rejectedCount = invoices.filter(i => i.status === "REJECTED").length;
    const totalCount = invoices.length;

    const filteredInvoices = filter === "ALL"
        ? invoices
        : filter === "PENDING"
            ? invoices.filter(i => isPending(i.status))
            : invoices.filter(i => i.status === filter);

    const getStatusStyles = (status) => {
        switch (status) {
            case "ACCEPTED": return "bg-emerald-500/10 text-emerald-700 border-emerald-500/20";
            case "REJECTED": return "bg-rose-500/10 text-rose-700 border-rose-500/20";
            case "DELIVERED": return "bg-emerald-500/10 text-emerald-700 border-emerald-500/20";
            case "VALIDATED": return "bg-amber-500/10 text-amber-700 border-amber-500/20";
            case "SENT_TO_PEPPOL": return "bg-indigo-500/10 text-indigo-700 border-indigo-500/20";
            case "SENT": return "bg-blue-500/10 text-blue-700 border-blue-500/20";
            default: return "bg-slate-500/10 text-slate-700 border-slate-500/20";
        }
    };

    return (
        <div className="space-y-10 animate-fade-in pb-20">
            {/* Intel Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-8 px-2 mt-4 md:mt-0">
                <div className="space-y-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-indigo-100 shadow-sm self-start leading-none">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div>
                        <span>Accounts Payable Channel Active</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Dashboard</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Review and approve inbound e-invoices.</p>
                </div>

                <div className="flex bg-white/70 backdrop-blur-md self-start lg:self-end border border-slate-100 p-1 rounded-xl shadow-sm overflow-hidden">
                    <div className="px-5 py-3 bg-indigo-600 rounded-lg text-white shadow-sm">
                        <p className="text-[10px] font-semibold uppercase tracking-wider leading-none opacity-90">Pending Decisions</p>
                        <p className="text-xl font-semibold mt-1 leading-none truncate">{pendingCount} <span className="text-[11px] opacity-75">DOCS</span></p>
                    </div>
                </div>
            </div>

            {/* Grid Metrics / Quick Filter */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
                {[
                    { label: "Pending", count: pendingCount, icon: "Clock", color: "text-amber-600", bg: "bg-amber-50", filter: "PENDING" },
                    { label: "Accepted", count: acceptedCount, icon: "CheckCircle2", color: "text-emerald-600", bg: "bg-emerald-50", filter: "ACCEPTED" },
                    { label: "Rejected", count: rejectedCount, icon: "XCircle", color: "text-rose-600", bg: "bg-rose-50", filter: "REJECTED" },
                    { label: "Total", count: totalCount, icon: "Layers", color: "text-indigo-600", bg: "bg-indigo-50", filter: "ALL" },
                ].map((stat, i) => {
                    const IconComponent = Icons[stat.icon] || Icons.HelpCircle;
                    const isActive = filter === stat.filter;
                    return (
                        <button
                            key={i}
                            type="button"
                            onClick={() => setFilter(stat.filter)}
                            className={`bg-white p-4 rounded-2xl border shadow-sm flex items-center space-x-3 text-left cursor-pointer select-none outline-none ${
                                isActive ? "border-indigo-200 bg-indigo-50/40" : "border-slate-100 hover:bg-slate-50"
                            }`}
                        >
                            <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center shrink-0 shadow-inner`}>
                                <IconComponent size={16} />
                            </div>
                            <div className="truncate">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">{stat.label}</p>
                                <p className="text-lg font-semibold text-slate-900 mt-1 leading-none">{stat.count}</p>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Main Registry */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-6 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Invoice</th>
                                <th className="hidden sm:table-cell px-6 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Supplier</th>
                                <th className="hidden lg:table-cell px-6 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Receipt Date</th>
                                <th className="px-6 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Total</th>
                                <th className="hidden md:table-cell px-6 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                                <th className="p-4 md:p-6 w-16"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredInvoices.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-10 py-32 text-center">
                                        <div className="flex flex-col items-center">
                                            <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-5 font-semibold">
                                                <Icons.CheckCheck size={30} />
                                            </div>
                                            <h3 className="text-base font-semibold text-slate-900 leading-none">Inbox Neutral</h3>
                                            <p className="text-slate-500 text-sm mt-2">You are all caught up. No pending invoices awaiting review.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredInvoices.map((inv) => (
                                    <tr
                                        key={inv.id}
                                        className="group hover:bg-slate-50 transition-colors cursor-pointer"
                                        onClick={() => navigate(`/buyer/invoice/${inv.id}`)}
                                    >
                                             <td className="px-5 md:px-10 py-4 md:py-5">
                                                <div className="flex items-center space-x-3 md:space-x-5">
                                                    <div className="w-10 h-10 bg-white/50 rounded-xl flex items-center justify-center text-indigo-600 shadow-inner border border-indigo-50 shrink-0">
                                                        <Icons.FileText size={16} />
                                                    </div>
                                                    <div className="truncate">
                                                        <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors truncate">
                                                            INV-{inv.invoice_number}
                                                        </p>
                                                        <div className="flex items-center space-x-1.5 mt-1">
                                                            <Icons.ShieldCheck size={12} className={inv.status === "REJECTED" ? "text-rose-500" : "text-emerald-500"} />
                                                            <p className="text-[11px] font-medium text-slate-500">{inv.status}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                             </td>
                                             <td className="hidden sm:table-cell px-6 md:px-10 py-6 md:py-7">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center text-slate-500 shrink-0 border border-slate-100 font-semibold shadow-inner">
                                                        {(inv.supplier_details?.company_name || 'S').charAt(0)}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-slate-700 truncate leading-none">
                                                            {inv.supplier_details?.company_name || 'Generic Supplier'}
                                                        </p>
                                                        <p className="text-[11px] font-medium text-slate-500 mt-1 leading-none opacity-90">Supply Partner</p>
                                                    </div>
                                                </div>
                                             </td>
                                             <td className="hidden lg:table-cell px-6 md:px-10 py-6 md:py-7">
                                                <p className="text-sm font-medium text-slate-600">
                                                    {new Date(inv.invoice_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </p>
                                             </td>
                                             <td className="px-5 md:px-10 py-4 md:py-5 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-sm md:text-base font-semibold text-slate-900 tracking-tight leading-none">
                                                        <span className="text-[11px] opacity-60 mr-1">AED</span>
                                                        {parseFloat(inv.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                    </span>
                                                    <span className="text-[11px] font-medium text-slate-500 mt-1 opacity-90">Invoice Total</span>
                                                </div>
                                             </td>
                                             <td className="hidden md:table-cell px-6 md:px-10 py-4 md:py-5 text-center">
                                                <span className={`px-3 py-2 rounded-xl text-[11px] font-semibold border uppercase tracking-wider leading-none ${getStatusStyles(inv.status)}`}>
                                                    {inv.status}
                                                </span>
                                             </td>
                                             <td className="px-4 md:px-10 py-6 md:py-7 text-right">
                                                <div className="w-9 h-9 flex items-center justify-center text-slate-400 group-hover:text-indigo-700 group-hover:bg-indigo-50/60 rounded-xl transition-colors shadow-sm border border-transparent hover:border-indigo-100/60">
                                                    <Icons.ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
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
