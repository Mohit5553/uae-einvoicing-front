import React, { useEffect, useState } from "react";
import { fetchInvoices } from "../../api/invoice.api";
import { useNavigate, useSearchParams } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

import * as Icons from "lucide-react";

export default function SupplierInvoices() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    let role = "SUPPLIER";
    const token = localStorage.getItem("token");
    if (token) {
        try {
            role = jwtDecode(token).role;
        } catch { }
    }

    useEffect(() => {
        setLoading(true);
        fetchInvoices().then(data => {
            setInvoices(data);
            setLoading(false);
        });
    }, []);

    useEffect(() => {
        const status = (searchParams.get("status") || "ALL").toUpperCase();
        setFilter(status);
    }, [searchParams]);

    const openInvoice = (id) => {
        if (role === "ADMIN") {
            navigate(`/admin/invoice/${id}`);
        } else {
            navigate(`/supplier/invoice/${id}`);
        }
    };

    const getStatusStyles = (status) => {
        switch (status) {
            case 'CREATED': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
            case 'ACCEPTED': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
            case 'REJECTED': return 'bg-rose-500/10 text-rose-600 border-rose-500/20';
            case 'PENDING': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
            case 'SENT': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
            case 'VALIDATED': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
            case 'SENT_TO_PEPPOL': return 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20';
            case 'DELIVERED': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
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
                    <div className="absolute inset-0 border-4 border-teal-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-teal-600 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Scanning Registry...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* Action Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2 mt-4 md:mt-0">
                <div className="space-y-1">
                    <h1 className="text-xl md:text-3xl font-semibold text-slate-900 tracking-tight leading-none">Invoices</h1>
                    <p className="text-slate-600 font-medium text-xs leading-none opacity-90">View and track sent invoices.</p>
                </div>
                
                <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl shadow-inner overflow-x-auto no-scrollbar scroll-smooth">
                    {['ALL', 'CREATED', 'SENT', 'VALIDATED', 'SENT_TO_PEPPOL', 'DELIVERED', 'ACCEPTED', 'REJECTED'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3.5 py-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap uppercase tracking-wider leading-none ${
                                filter === f 
                                ? 'bg-white text-teal-700 shadow-sm' 
                                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Table Card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px] md:min-w-full">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Invoice</th>
                                <th className="hidden lg:table-cell px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Recipient</th>
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Total</th>
                                <th className="hidden sm:table-cell px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredInvoices.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-10 py-32 text-center">
                                        <div className="flex flex-col items-center">
                                            <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-5">
                                                <Icons.FolderSearch size={30} />
                                            </div>
                                            <h3 className="text-base font-semibold text-slate-900">No records located</h3>
                                            <p className="text-slate-500 text-xs md:text-sm mt-1">Adjust filters or create a new invoice to populate the ledger.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredInvoices.map((inv) => {
                                    const buyerTrn = inv?.buyer_details?.vat_number ?? inv?.buyer_trn ?? "";
                                    const buyerName = inv?.buyer_details?.company_name ?? "Trusted Counterparty";
                                    return (
                                        <tr
                                            key={inv.id}
                                            className="group hover:bg-slate-50/80 transition-colors cursor-pointer"
                                            onClick={() => openInvoice(inv.id)}
                                        >
                                             <td className="px-5 md:px-10 py-4 md:py-5">
                                                <div className="flex items-center space-x-3 md:space-x-5">
                                                    <div className="w-10 h-10 bg-white/50 rounded-xl flex items-center justify-center text-teal-700 shadow-inner border border-teal-50 shrink-0">
                                                        <Icons.FileText size={16} />
                                                    </div>
                                                    <div className="truncate">
                                                        <p className="text-sm font-semibold text-slate-900 group-hover:text-teal-700 transition-colors truncate">
                                                            INV-{inv.invoice_number}
                                                        </p>
                                                        <p className="text-[11px] font-medium text-slate-500 mt-1">
                                                            {new Date(inv.invoice_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                        </p>
                                                    </div>
                                                </div>
                                             </td>
                                             <td className="hidden lg:table-cell px-10 py-8">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center text-slate-500 shrink-0 border border-slate-100 font-semibold shadow-inner">
                                                        {(buyerTrn.charAt(0) || buyerName.charAt(0) || "-")}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-slate-700 truncate">TRN: {buyerTrn || "-"}</p>
                                                        <p className="text-[11px] font-medium text-slate-500 opacity-80">{buyerName}</p>
                                                    </div>
                                                </div>
                                             </td>
                                             <td className="px-5 md:px-10 py-4 md:py-5 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-sm md:text-base font-semibold text-slate-900 tracking-tight">
                                                        <span className="text-[11px] opacity-60 mr-1">AED</span>
                                                        {parseFloat(inv.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                    </span>
                                                    <span className="sm:hidden text-[10px] font-semibold text-teal-700 mt-1.5 uppercase tracking-wider">{inv.status}</span>
                                                    <span className="hidden sm:block text-[11px] font-medium text-slate-500 mt-1 whitespace-nowrap opacity-80">VAT: AED {parseFloat(inv.vat_amount).toLocaleString()}</span>
                                                </div>
                                             </td>
                                             <td className="hidden sm:table-cell px-5 md:px-10 py-4 md:py-5">
                                                <div className="flex justify-center">
                                                    <span className={`px-3 py-2 rounded-xl text-[11px] font-semibold border uppercase tracking-wider leading-none shadow-sm ${getStatusStyles(inv.status)}`}>
                                                        {inv.status}
                                                    </span>
                                                </div>
                                            </td>
                                             <td className="px-5 md:px-10 py-4 md:py-5 text-right">
                                                <button className="p-2.5 text-slate-400 group-hover:text-teal-700 hover:bg-teal-50/50 rounded-xl transition-colors shadow-sm border border-transparent hover:border-teal-100/60">
                                                    <Icons.ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                                </button>
                                             </td>
                                        </tr>
                                    );
                                    })
                                )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
