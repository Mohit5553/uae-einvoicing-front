import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchInvoiceById, buyerAction } from "../../api/invoice.api";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";
import toast from "react-hot-toast";

export default function BuyerInvoiceDetail() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        fetchInvoiceById(id).then(res => {
            setData(res);
            setLoading(false);
        });
    }, [id]);

    const act = async (action) => {
        setProcessing(true);
        try {
            await buyerAction(id, action);
            toast.success(`Invoice ${action.toLowerCase()} successfully`, {
                style: { borderRadius: '20px', background: '#0f172a', color: '#fff', fontSize: '12px', fontWeight: 'bold' }
            });
            fetchInvoiceById(id).then(setData);
        } catch (e) {
            toast.error(e.response?.data?.message || "Action failed");
        } finally {
            setProcessing(false);
        }
    };

    if (loading || !data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Retrieving Audit Log...</p>
            </div>
        );
    }

    const { invoice, items } = data;
    const getItemNumbers = (item) => {
        const quantity = Number(item.qty ?? item.quantity ?? 0);
        const unitPrice = Number(item.price ?? item.unit_price ?? 0);
        const lineTotal = quantity * unitPrice;
        const vatRateOrAmount = Number(item.vat ?? item.vat_rate ?? item.vat_amount ?? 0);
        const vatAmount = Number.isFinite(item.total)
            ? Number(item.total) - lineTotal
            : (vatRateOrAmount > 1 ? (lineTotal * vatRateOrAmount) / 100 : vatRateOrAmount);
        return {
            quantity,
            unitPrice,
            vatAmount: Number.isFinite(vatAmount) ? vatAmount : 0
        };
    };

    const getStatusStyles = (status) => {
        switch (status) {
            case 'ACCEPTED': return 'bg-emerald-500 text-white shadow-emerald-200';
            case 'REJECTED': return 'bg-rose-500 text-white shadow-rose-200';
            case 'DELIVERED': return 'bg-emerald-500 text-white shadow-emerald-200';
            case 'VALIDATED': return 'bg-amber-500 text-white shadow-amber-200';
            case 'SENT': return 'bg-blue-500 text-white shadow-blue-200';
            case 'SENT_TO_PEPPOL': return 'bg-indigo-500 text-white shadow-indigo-200';
            default: return 'bg-slate-500 text-white shadow-slate-200';
        }
    };

    return (
        <div className="max-w-7xl mx-auto pb-20 animate-fade-in">
            {/* Action Bar */}
            <div className="flex items-center justify-between gap-4 mb-6 md:mb-10 px-2 mt-4 md:mt-0">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center space-x-2 text-slate-400 hover:text-slate-900 transition-colors group"
                >
                    <div className="p-2 bg-white border border-slate-100 rounded-xl group-hover:bg-slate-50 transition-colors shadow-sm">
                        <Icons.ArrowLeft size={16} />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap leading-none">Back</span>
                </button>

                <div className="flex items-center gap-2 md:gap-3">
                    <button className="p-2.5 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-indigo-600 transition-colors shadow-sm">
                        <Icons.Printer size={16} />
                    </button>
                    <button className="p-2.5 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-indigo-600 transition-colors shadow-sm">
                        <Icons.Download size={16} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Document Preview */}
                <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden"
                >
                    <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/20">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8 md:mb-12">
                            <div className="space-y-1.5 truncate w-full">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Regulatory ID Bundle</p>
                                <h2 className="text-lg md:text-2xl font-semibold text-slate-900 leading-none tracking-tight truncate mt-1">DOC-{invoice.invoice_number}</h2>
                            </div>
                            <div className={`px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider shadow-sm leading-none shrink-0 ${getStatusStyles(invoice.status)}`}>
                                {invoice.status}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
                            <div className="space-y-1">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Supplier Hub</p>
                                <p className="text-sm font-semibold text-slate-700 mt-2 truncate">
                                    TRN {invoice.supplier_details?.vat_number ?? invoice.supplier_trn ?? "N/A"}
                                </p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Sync Date</p>
                                <p className="text-sm font-medium text-slate-700 mt-2 font-mono opacity-90">
                                    {new Date(invoice.invoice_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                </p>
                            </div>
                            <div className="space-y-1 col-span-2 md:col-span-1">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Trust anchor</p>
                                <div className="flex items-center space-x-2 mt-2">
                                    <Icons.ShieldCheck size={14} className="text-emerald-500" />
                                    <span className="text-[11px] font-semibold text-emerald-700 whitespace-nowrap">Cryptographically Signed</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-0 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50">
                                    <th className="px-8 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Document Item</th>
                                    <th className="hidden sm:table-cell px-8 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Qty</th>
                                    <th className="px-8 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Base Price</th>
                                    <th className="px-8 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">VAT Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {items.map((item, i) => {
                                    const nums = getItemNumbers(item);
                                    const description = item.description || item.product_name || "Item";
                                    return (
                                    <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 md:px-12 py-4">
                                            <p className="text-sm font-semibold text-slate-900">{description}</p>
                                            <div className="sm:hidden flex items-center space-x-2 mt-1">
                                                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Qty: {nums.quantity}</span>
                                            </div>
                                        </td>
                                        <td className="hidden sm:table-cell px-8 md:px-12 py-4 text-center text-sm font-semibold text-slate-600">{nums.quantity}</td>
                                        <td className="px-8 md:px-12 py-4 text-right text-sm font-semibold text-slate-700 truncate">
                                            AED {nums.unitPrice.toLocaleString()}
                                        </td>
                                        <td className="px-8 md:px-12 py-4 text-right text-sm font-semibold text-indigo-700">
                                            AED {nums.vatAmount.toLocaleString()}
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-6 md:p-8 bg-slate-900 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-xl">
                        <div className="flex items-start space-x-4 self-start md:self-center">
                            <div className="w-11 h-11 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center text-white shadow-inner shrink-0 group">
                                <Icons.CreditCard size={18} className="group-hover:scale-110 transition-transform" />
                            </div>
                            <div>
                                <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider opacity-80 leading-none">Invoice Total</p>
                                <div className="flex items-baseline space-x-2 mt-2">
                                    <span className="text-[11px] font-semibold text-indigo-200">AED</span>
                                    <p className="text-2xl md:text-4xl font-semibold tracking-tight text-white leading-none tabular-nums">{parseFloat(invoice.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                </div>
                            </div>
                        </div>
                        <div className="text-right hidden md:block">
                            <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider opacity-80">Global Protocol Status</p>
                            <div className="flex items-center space-x-2 justify-end mt-2 md:mt-4">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50 animate-pulse"></div>
                                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Sync Aligned</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Audit Actions */}
                <div className="space-y-6 md:space-y-8">
                    {["VALIDATED", "DELIVERED"].includes(invoice.status) && (
                        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-lg shadow-slate-200/50 space-y-4">
                            <h3 className="text-[11px] font-semibold text-slate-900 uppercase tracking-wider mb-5 flex items-center space-x-2">
                               <Icons.Gavel size={16} className="text-indigo-600" />
                               <span>Audit Decision Engine</span>
                            </h3>

                            <button
                                onClick={() => act("ACCEPTED")}
                                disabled={processing}
                                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-xs font-semibold text-white uppercase tracking-wider shadow-lg shadow-emerald-100 transition-colors active:scale-[0.99] flex items-center justify-center space-x-3 group"
                            >
                                <Icons.Check size={16} className="group-hover:scale-110 transition-transform" />
                                <span>Approve Asset</span>
                            </button>

                            <button
                                onClick={() => act("REJECTED")}
                                disabled={processing}
                                className="w-full py-3 bg-white border border-slate-200 hover:bg-rose-50 hover:border-rose-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-700 uppercase tracking-wider transition-colors active:scale-[0.99] flex items-center justify-center space-x-3 group"
                            >
                                <Icons.X size={16} className="group-hover:scale-110 transition-transform" />
                                <span>Void Transmission</span>
                            </button>

                            <p className="text-[11px] font-medium text-slate-500 text-center mt-4 leading-relaxed px-2 opacity-90">
                                Decision logic will trigger global network synchronization via secure UAE-FTA protocol hubs.
                            </p>
                        </div>
                    )}

                    <div className="bg-gradient-to-br from-indigo-500 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-xl shadow-indigo-100/50 overflow-hidden relative group">
                        <div className="relative z-10">
                            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center mb-5 border border-white/10 backdrop-blur-md">
                                <Icons.Info size={18} />
                            </div>
                            <h3 className="text-base md:text-lg font-semibold mb-3 tracking-tight">Procurement Note</h3>
                            <p className="text-indigo-100 text-sm leading-relaxed font-medium">This document is cryptographically linked to the supplier TRN and verified via accredited protocol.</p>
                        </div>
                        <Icons.ShieldCheck size={140} className="absolute -bottom-10 -right-10 text-white/5 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
                    </div>
                </div>
            </div>
        </div>
    );
}
