import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchInvoiceById, sendToASP } from "../../api/invoice.api";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import toast from "react-hot-toast";

export default function SupplierInvoiceDetail() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        fetchInvoiceById(id).then(res => {
            setData(res);
            setLoading(false);
        });
    }, [id]);

    if (loading || !data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-teal-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-teal-600 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Decrypting Document...</p>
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
            vatRate: Number(item.vat ?? item.vat_rate ?? 0),
            vatAmount: Number.isFinite(vatAmount) ? vatAmount : 0
        };
    };

    const handleSendToASP = async () => {
        try {
            await sendToASP(invoice.id);
            toast.success("Packet sent to ASP", {
                style: { borderRadius: '20px', background: '#0f172a', color: '#fff', fontSize: '12px', fontWeight: 'bold' }
            });
            navigate("/supplier/invoices");
        } catch (err) {
            toast.error("Transmission Error");
        }
    };

    const getStatusStyles = (status) => {
        switch (status) {
            case 'ACCEPTED': return 'bg-emerald-500 text-white shadow-emerald-200';
            case 'REJECTED': return 'bg-rose-500 text-white shadow-rose-200';
            case 'SENT': return 'bg-blue-500 text-white shadow-blue-200';
            case 'VALIDATED': return 'bg-amber-500 text-white shadow-amber-200';
            case 'SENT_TO_PEPPOL': return 'bg-indigo-500 text-white shadow-indigo-200';
            case 'DELIVERED': return 'bg-emerald-500 text-white shadow-emerald-200';
            default: return 'bg-amber-500 text-white shadow-amber-200';
        }
    };

    const formatStamp = (value) => {
        if (!value) return "";
        const dt = new Date(value);
        if (Number.isNaN(dt.getTime())) return "";
        return dt.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    };

    const timelineSteps = [
        {
            key: "created",
            title: "Draft Metadata",
            sub: invoice.created_at ? `Created ${formatStamp(invoice.created_at)}` : "Document initialized",
            done: !!invoice.created_at
        },
        {
            key: "sent",
            title: "ASP Transmission",
            sub: invoice.sent_at ? `Sent ${formatStamp(invoice.sent_at)}` : "Awaiting ASP submission",
            done: !!invoice.sent_at
        },
        {
            key: "validated",
            title: "ASP Validation",
            sub: invoice.validated_at ? `Validated ${formatStamp(invoice.validated_at)}` : "Pending validation",
            done: !!invoice.validated_at
        },
        {
            key: "peppol",
            title: "Secure Delivery",
            sub: invoice.sent_to_peppol_at ? `Sent ${formatStamp(invoice.sent_to_peppol_at)}` : "Waiting for secure send",
            done: !!invoice.sent_to_peppol_at
        },
        {
            key: "delivered",
            title: "Buyer Receipt",
            sub: invoice.delivered_at ? `Delivered ${formatStamp(invoice.delivered_at)}` : "Pending delivery",
            done: !!invoice.delivered_at
        },
        {
            key: "buyer",
            title: "Buyer Decision",
            sub: invoice.buyer_action_at ? `${invoice.status} ${formatStamp(invoice.buyer_action_at)}` : "Awaiting buyer action",
            done: !!invoice.buyer_action_at
        },
        {
            key: "fta",
            title: "FTA Clearance",
            sub: invoice.fta_reported_at ? `Reported ${formatStamp(invoice.fta_reported_at)}` : "Awaiting tax report",
            done: !!invoice.fta_reported_at
        }
    ];

    const currentIndex = (() => {
        const idx = timelineSteps.findIndex(step => !step.done);
        return idx === -1 ? timelineSteps.length - 1 : idx;
    })();

    return (
        <div className="max-w-7xl mx-auto pb-20 animate-fade-in">
            {/* Action Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6 md:mb-10 px-2 mt-4 md:mt-0">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center space-x-2 text-slate-400 hover:text-slate-900 transition-colors group self-start"
                >
                    <div className="p-2 bg-white border border-slate-100 rounded-xl group-hover:bg-slate-50 transition-colors shadow-sm">
                        <Icons.ArrowLeft size={16} />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider leading-none">Back</span>
                </button>

                <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto">
                    <div className="flex items-center space-x-2 flex-grow md:flex-grow-0">
                        <button className="p-2.5 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-teal-600 transition-colors shadow-sm flex-1 md:flex-none flex items-center justify-center">
                            <Icons.Printer size={16} />
                        </button>
                        <button className="p-2.5 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-teal-600 transition-colors shadow-sm flex-1 md:flex-none flex items-center justify-center">
                            <Icons.Download size={16} />
                        </button>
                    </div>
                    {invoice.status === "CREATED" && (
                        <button
                            onClick={handleSendToASP}
                            className="bg-teal-600 px-5 md:px-6 py-3 rounded-xl text-xs font-semibold text-white hover:bg-teal-700 transition-colors uppercase tracking-wider shadow-lg shadow-teal-100 flex items-center justify-center space-x-2 flex-[2] md:flex-none"
                        >
                            <Icons.Zap size={14} className="group-hover:animate-pulse" />
                            <span>Validate Hub</span>
                        </button>
                    )}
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
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider shrink-0">Protocol Bundle</p>
                                <h2 className="text-lg md:text-2xl font-semibold text-slate-900 truncate leading-none tracking-tight mt-1">DOC-{invoice.invoice_number}</h2>
                            </div>
                            <div className={`px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider shadow-sm leading-none shrink-0 ${getStatusStyles(invoice.status)}`}>
                                {invoice.status}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
                            <div className="space-y-1">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider opacity-90">Supplier Identity</p>
                                <p className="text-sm font-semibold text-slate-700 mt-2 truncate">
                                    TRN {invoice.supplier_details?.vat_number ?? invoice.supplier_trn ?? "N/A"}
                                </p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider opacity-90">Buyer Hub</p>
                                <p className="text-sm font-semibold text-slate-700 mt-2 truncate">
                                    TRN {invoice.buyer_details?.vat_number ?? invoice.buyer_trn ?? "N/A"}
                                </p>
                            </div>
                            <div className="space-y-1 col-span-2 md:col-span-1">
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider opacity-90">Sync Timeline</p>
                                <p className="text-sm font-medium text-slate-700 mt-2 font-mono opacity-90">{new Date(invoice.invoice_date).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-0 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50">
                                    <th className="px-6 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                                    <th className="hidden sm:table-cell px-6 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Qty</th>
                                    <th className="px-6 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Unit Price</th>
                                    <th className="hidden xs:table-cell px-6 md:px-12 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">VAT Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {items.map((item, i) => {
                                    const nums = getItemNumbers(item);
                                    const description = item.description || item.product_name || "Item";
                                    return (
                                        <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 md:px-12 py-4 md:py-5">
                                                <p className="text-sm font-semibold text-slate-900">{description}</p>
                                                <p className="text-[11px] text-slate-500 font-medium mt-1">VAT Protocol: {nums.vatRate}%</p>
                                                <div className="sm:hidden mt-1 text-[11px] font-medium text-slate-600">Qty: {nums.quantity}</div>
                                            </td>
                                            <td className="hidden sm:table-cell px-6 md:px-12 py-4 md:py-5 text-center text-sm font-semibold text-slate-600">{nums.quantity}</td>
                                            <td className="px-6 md:px-12 py-4 md:py-5 text-right text-sm font-semibold text-slate-700 truncate">
                                                AED {nums.unitPrice.toLocaleString()}
                                            </td>
                                            <td className="hidden xs:table-cell px-6 md:px-12 py-4 md:py-5 text-right text-sm font-semibold text-teal-700">
                                                AED {nums.vatAmount.toLocaleString()}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-6 md:p-8 bg-slate-900 text-white flex flex-col md:flex-row justify-between items-center gap-8 shadow-xl">
                        <div className="flex items-center space-x-3 self-start md:self-center">
                            <div className="w-11 h-11 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center text-white shadow-inner shrink-0 group">
                                <Icons.ShieldCheck size={18} className="group-hover:scale-110 transition-transform opacity-90" />
                            </div>
                            <div>
                                <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider opacity-80 leading-none">Global Compliance Core</p>
                                <p className="text-sm font-medium text-teal-200 mt-1">Cryptographically Aligned</p>
                            </div>
                        </div>
                        <div className="text-center md:text-right w-full md:w-auto">
                            <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider opacity-80">Invoice Total</p>
                            <div className="flex items-baseline justify-center md:justify-end space-x-2 mt-2 md:mt-4">
                                <span className="text-[11px] font-semibold text-teal-200 uppercase tracking-wider leading-none">AED</span>
                                <p className="text-2xl md:text-4xl font-semibold tracking-tight text-white leading-none tabular-nums">{parseFloat(invoice.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Side Intelligence */}
                <div className="space-y-6 md:space-y-8">
                    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-lg shadow-slate-200/50">
                        <h3 className="text-[11px] font-semibold text-slate-900 uppercase tracking-wider mb-6 flex items-center space-x-2">
                           <Icons.Activity size={16} className="text-teal-600" />
                           <span>Audit Timeline</span>
                        </h3>
                        <div className="space-y-6 md:space-y-8 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-slate-100">
                            {timelineSteps.map((step, i) => {
                                const isDone = step.done;
                                const isCurrent = !isDone && i === currentIndex;
                                const dotClass = isDone
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                                    : isCurrent
                                        ? "bg-amber-50 border-amber-200 text-amber-600"
                                        : "bg-white border-slate-100 text-slate-300";
                                const titleClass = isDone ? "text-slate-900" : isCurrent ? "text-slate-900" : "text-slate-400";
                                return (
                                    <div key={step.key} className="relative pl-10">
                                        <div className={`absolute left-0 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center ${dotClass} shadow-sm z-10`}>
                                            <Icons.ChevronRight size={10} />
                                        </div>
                                        <p className={`text-sm font-semibold tracking-tight ${titleClass}`}>{step.title}</p>
                                        <p className="text-[11px] text-slate-500 font-medium mt-1">{step.sub}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    
                </div>
            </div>
        </div>
    );
}
