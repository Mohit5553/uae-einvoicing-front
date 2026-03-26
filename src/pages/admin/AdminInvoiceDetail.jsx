import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchAdminInvoiceById, updateInvoiceStatus } from "../../api/admin.api";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { toast } from "react-hot-toast";

export default function AdminInvoiceDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadData = () => {
        setLoading(true);
        fetchAdminInvoiceById(id).then(res => {
            setData(res);
            setLoading(false);
        });
    };

    useEffect(() => {
        loadData();
    }, [id]);

    const handleValidate = async () => {
        try {
            await updateInvoiceStatus(id, 'VALIDATED');
            toast.success("Document Integrity Verified & Validated");
            loadData(); // Refresh data
        } catch (err) {
            toast.error("Validation failed");
        }
    };

    const handleExport = () => {
        const toastId = toast.loading("Preparing PDF...");
        setTimeout(() => {
            window.print();
            toast.success("PDF Generation Protocol Initiated", { id: toastId });
        }, 1000);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!data) return null;
    const { invoice, items } = data;

    const getStatusStyle = (status) => {
        switch (status) {
            case 'ACCEPTED': return 'bg-emerald-50 text-emerald-600 border-emerald-100 ring-emerald-500/10';
            case 'DELIVERED': return 'bg-emerald-50 text-emerald-600 border-emerald-100 ring-emerald-500/10';
            case 'VALIDATED': return 'bg-amber-50 text-amber-600 border-amber-100 ring-amber-500/10';
            case 'SENT': return 'bg-blue-50 text-blue-600 border-blue-100 ring-blue-500/10';
            case 'SENT_TO_PEPPOL': return 'bg-indigo-50 text-indigo-600 border-indigo-100 ring-indigo-500/10';
            case 'REJECTED': return 'bg-rose-50 text-rose-600 border-rose-100 ring-rose-500/10';
            case 'PENDING': return 'bg-amber-50 text-amber-600 border-amber-100 ring-amber-500/10';
            default: return 'bg-slate-50 text-slate-600 border-slate-100 ring-slate-500/10';
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-20 print:m-0 print:p-0">
            {/* Header / Actions */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 no-print px-2 mt-4 md:mt-0 relative z-10">
                <div className="flex items-center space-x-4 md:space-x-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 md:w-12 md:h-12 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-colors active:scale-95 shrink-0 shadow-sm flex items-center justify-center p-0"
                    >
                        <Icons.ArrowLeft size={18} />
                    </button>
                    <div className="truncate">
                        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-indigo-100 mb-2 leading-none">
                            <Icons.ShieldAlert size={12} className="animate-pulse" />
                            <span>System Compliance Audit</span>
                        </div>
                        <h1 className="text-xl md:text-2xl font-semibold text-slate-900 tracking-tight leading-none truncate">Invoice #{invoice.invoice_number.slice(-8)}</h1>
                        <p className="text-slate-500 font-medium text-xs mt-1 truncate">Full Node ID: {invoice.invoice_number}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 w-full lg:w-auto">
                    <button
                        onClick={handleExport}
                        className="flex-1 lg:flex-none flex items-center justify-center space-x-2 px-5 py-3 bg-white border border-slate-100 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors active:scale-[0.99] shadow-sm uppercase tracking-wider"
                    >
                        <Icons.Terminal size={16} />
                        <span>System Dump</span>
                    </button>
                    <button
                        onClick={handleValidate}
                        className={`flex-2 lg:flex-none flex items-center justify-center space-x-2 px-6 py-3 rounded-xl text-xs font-semibold text-white transition-colors active:scale-[0.99] shadow-lg shadow-indigo-200 flex-grow lg:flex-grow-0 uppercase tracking-wider ${
                            invoice.status === 'VALIDATED' ? 'bg-slate-900 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                        }`}
                        disabled={invoice.status === 'VALIDATED'}
                    >
                        {invoice.status === 'VALIDATED' ? <Icons.ShieldCheck size={16} /> : <Icons.Zap size={16} className="animate-pulse" />}
                        <span>{invoice.status === 'VALIDATED' ? 'Authorized Node' : 'Initialize Auth'}</span>
                    </button>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print-container">
                {/* Main Document View */}
                <div className="lg:col-span-2 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl border border-slate-100 shadow-lg p-6 md:p-8 space-y-8"
                    >
                        {/* Status Ribbon */}
                        <div className="flex flex-row items-start justify-between gap-4">
                            <div className="space-y-2">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Protocol Status</p>
                                <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-wider uppercase border ring-2 ${getStatusStyle(invoice.status)}`}>
                                    {invoice.status}
                                </span>
                            </div>
                            <div className="text-right shrink-0">
                                <div className="text-indigo-700 font-semibold text-lg md:text-2xl leading-none">ZATCA</div>
                                <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider mt-1">Audit Portal</p>
                            </div>
                        </div>

                        {/* Addresses */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-10 py-6 md:py-10 border-y border-slate-100 relative">
                            <div className="space-y-4">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center leading-none opacity-80">
                                    <Icons.Globe size={14} className="mr-3 text-indigo-500" /> Origin Node (Supplier)
                                </p>
                                <div className="space-y-3">
                                    <h3 className="text-base md:text-lg font-semibold text-slate-900 tracking-tight leading-none">{invoice.supplier_details?.company_name || "Protocol Nexus-X"}</h3>
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">Identity Hash (TRN)</p>
                                        <p className="text-sm font-semibold text-indigo-700 tracking-tight">{invoice.supplier_details?.vat_number || "AED-SYS-000"}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center leading-none opacity-80">
                                    <Icons.Cpu size={14} className="mr-3 text-indigo-500" /> Target Node (Buyer)
                                </p>
                                <div className="space-y-3">
                                    <h3 className="text-base md:text-lg font-semibold text-slate-900 tracking-tight leading-none">{invoice.buyer_details?.company_name || "Secure-Gateway"}</h3>
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">Identity Hash (TRN)</p>
                                        <p className="text-sm font-semibold text-indigo-700 tracking-tight">{invoice.buyer_details?.vat_number || "AED-SYS-999"}</p>
                                    </div>
                                </div>
                            </div>
                            <Icons.GitMerge size={80} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-900/5 rotate-90 hidden sm:block" />
                        </div>

                        {/* Line Items Table */}
                        <div className="space-y-6">
                            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Audit Allocation</p>
                            <div className="rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50/50">
                                        <tr>
                                            <th className="px-4 md:px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Descriptor</th>
                                            <th className="hidden sm:table-cell px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Qty</th>
                                            <th className="px-4 md:px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Unit Price</th>
                                            <th className="hidden xs:table-cell px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Tax (VAT)</th>
                                            <th className="px-4 md:px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {items.map((item, idx) => {
                                            const qty = parseFloat(item.qty || item.quantity || 0);
                                            const price = parseFloat(item.price || item.unit_price || 0);
                                            const vat = parseFloat(item.vat || item.vat_amount || 0);
                                            const total = (qty * price) + vat;

                                            return (
                                                <tr key={idx} className="group hover:bg-slate-50 transition-colors">
                                                    <td className="px-4 md:px-6 py-4 md:py-5">
                                                        <p className="text-sm font-semibold text-slate-800 truncate max-w-[100px] md:max-w-none">{item.description || item.product_name}</p>
                                                        <p className="sm:hidden text-[8px] text-slate-400 font-bold uppercase mt-0.5 tracking-tighter">Quantity: {qty}</p>
                                                    </td>
                                                    <td className="hidden sm:table-cell px-6 py-3 text-sm font-semibold text-slate-600 text-center">{qty}</td>
                                                    <td className="px-4 md:px-6 py-3 text-sm font-semibold text-slate-600 text-right">{price.toLocaleString()}</td>
                                                    <td className="hidden xs:table-cell px-6 py-3 text-sm font-semibold text-indigo-700 text-right">{vat.toLocaleString()}</td>
                                                    <td className="px-4 md:px-6 py-3 text-sm font-semibold text-slate-900 text-right">{total.toLocaleString()}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    {/* Summary Card */}
                    <div className="bg-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-xl shadow-slate-200/40 relative overflow-hidden group print:bg-slate-100 print:text-slate-900 print:shadow-none print:border print:border-slate-200">
                        <div className="relative z-10">
                            <Icons.Wallet size={24} className="text-indigo-400 mb-6 group-hover:scale-105 transition-transform" />
                            <p className="text-[11px] font-semibold opacity-75 uppercase tracking-wider mb-3 leading-none">Invoice Total</p>
                            <div className="space-y-2">
                                <p className="text-[11px] font-medium opacity-60 uppercase tracking-wider leading-none">AED CURRENCY PROTOCOL</p>
                                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight leading-none tabular-nums">
                                    {parseFloat(invoice.total_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </h2>
                            </div>
                            <div className="mt-8 pt-6 border-t border-white/10 space-y-4">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="opacity-60 font-semibold uppercase tracking-wider">Core Subtotal</span>
                                    <span className="font-semibold text-sm tabular-nums">{(parseFloat(invoice.total_amount) - parseFloat(invoice.vat_amount)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="opacity-60 font-semibold uppercase tracking-wider">Zakat / VAT (5%)</span>
                                    <span className="font-semibold text-indigo-200 text-sm tabular-nums">+{parseFloat(invoice.vat_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            </div>
                        </div>
                        <Icons.Compass size={180} className="absolute -bottom-20 -right-20 text-white/5 animate-spin-slow pointer-events-none" />
                    </div>

                    {/* Timeline / Logs */}
                    <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-5 no-print shadow-sm">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Audit Timeline</p>
                        <div className="space-y-6">
                            {[
                                { status: 'Drafted', time: invoice.created_at, icon: 'FilePlus' },
                                { status: 'ASP Submitted', time: invoice.sent_at, icon: 'Send' },
                                { status: 'Validated', time: invoice.validated_at, icon: 'ShieldCheck' },
                                { status: 'Buyer Action', time: invoice.buyer_action_at, icon: 'UserCheck' }
                            ].filter(step => step.time).map((step, i) => (
                                <div key={i} className="flex items-center space-x-4">
                                    <div className={`w-8 h-8 rounded-full ${i === 0 ? 'bg-indigo-50 text-indigo-500' : 'bg-slate-50 text-slate-400'} flex items-center justify-center`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-indigo-500 animate-pulse' : 'bg-slate-300'}`}></div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">{step.status}</p>
                                        <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                                            {new Date(step.time).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
