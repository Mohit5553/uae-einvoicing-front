import React, { useEffect, useState } from "react";
import { fetchInvoiceById, validateInvoice, sendToPeppol, deliverInvoice } from "../../api/invoice.api";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";
import toast from "react-hot-toast";

export default function ASPValidation() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [result, setResult] = useState(null);
    const [scanning, setScanning] = useState(false);
    const [processing, setProcessing] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchInvoiceById(id).then(setData);
    }, [id]);

    const refreshInvoice = async () => {
        const res = await fetchInvoiceById(id);
        setData(res);
        return res;
    };

    const runValidation = async () => {
        setScanning(true);
        // Simulate scan delay for dramatic effect
        await new Promise(r => setTimeout(r, 2000));
        
        try {
            const res = await validateInvoice(id);
            setResult(res);
            if (res.status === "VALIDATED") {
                toast.success("Cryptographic Integrity Verified");
            } else {
                toast.error("Validation Protocol Breach");
            }
            await refreshInvoice();
        } catch (err) {
            const data = err.response?.data;
            const isValidationResponse = data && data.status === "FAILED" && Array.isArray(data.errors);
            setResult(isValidationResponse ? data : { status: "FAILED", errors: data?.errors || ["Network transmission timeout"] });
            if (isValidationResponse) {
                toast.error("Structural anomalies detected");
            } else {
                toast.error("Diagnostic Engine Failure");
            }
        }
        setScanning(false);
    };

    const sendSecurely = async () => {
        setProcessing(true);
        try {
            await sendToPeppol(id);
            toast.success("Secure transfer initiated");
            await refreshInvoice();
        } catch (err) {
            toast.error(err.response?.data?.message || "Secure transfer failed");
        } finally {
            setProcessing(false);
        }
    };

    const markDelivered = async () => {
        setProcessing(true);
        try {
            await deliverInvoice(id);
            toast.success("Delivery confirmed");
            await refreshInvoice();
        } catch (err) {
            toast.error(err.response?.data?.message || "Delivery update failed");
        } finally {
            setProcessing(false);
        }
    };

    if (!data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-amber-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-amber-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Mounting Partition...</p>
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

    return (
        <div className="max-w-5xl mx-auto pb-20 animate-fade-in">
            {/* Nav Bar */}
            <div className="flex flex-row items-center justify-between gap-4 mb-6 md:mb-10 px-2 mt-4 md:mt-0 relative z-10">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center space-x-2 text-slate-400 hover:text-slate-900 transition-colors group"
                >
                    <div className="p-2 bg-white border border-slate-100 rounded-xl group-hover:bg-slate-50 transition-colors shadow-sm">
                        <Icons.ArrowLeft size={16} />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap leading-none">Abort</span>
                </button>

                <div className="flex items-center space-x-2 bg-slate-50 px-4 py-2 rounded-full border border-slate-100 shadow-inner">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider whitespace-nowrap">Engine Active</span>
                </div>
            </div>

            <div className="mb-8 space-y-6">
                {scanning && (
                    <div className="py-10 flex flex-col items-center justify-center space-y-4">
                        <div className="relative w-16 h-16">
                            <div className="absolute inset-0 border-[4px] border-slate-200 rounded-full"></div>
                            <div className="absolute inset-0 border-[4px] border-amber-500 rounded-full border-t-transparent animate-spin"></div>
                        </div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Running Diagnostic</p>
                    </div>
                )}

                {!scanning && (
                    <>
                        {invoice.status === "SENT" && !result && (
                            <button
                                onClick={runValidation}
                                className="w-full py-3.5 md:py-4 bg-amber-500 hover:bg-amber-600 rounded-2xl text-xs font-semibold text-white uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all active:scale-[0.99] leading-none"
                            >
                                Initialize Manifest Scan
                            </button>
                        )}

                        {invoice.status === "VALIDATED" && (
                            <button
                                onClick={sendSecurely}
                                disabled={processing}
                                className="w-full py-3.5 md:py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed rounded-2xl text-xs font-semibold text-white uppercase tracking-wider shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.99] leading-none"
                            >
                                Send Securely (Peppol)
                            </button>
                        )}

                        {invoice.status === "SENT_TO_PEPPOL" && (
                            <button
                                onClick={markDelivered}
                                disabled={processing}
                                className="w-full py-3.5 md:py-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed rounded-2xl text-xs font-semibold text-white uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.99] leading-none"
                            >
                                Confirm Delivery
                            </button>
                        )}

                        {result && (
                            <div className={`p-6 md:p-8 rounded-2xl md:rounded-3xl border shadow-lg flex flex-col items-center text-center ${
                                result.status === "VALIDATED"
                                    ? "bg-emerald-500/5 md:bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
                                    : "bg-rose-500/5 md:bg-rose-500/10 border-rose-500/20 text-rose-600"
                            }`}>
                                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center mb-5 md:mb-6 ${
                                    result.status === "VALIDATED" ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30" : "bg-rose-500 text-white shadow-lg shadow-rose-500/30"
                                }`}>
                                    {result.status === "VALIDATED" ? <Icons.CheckCircle2 size={22} className="md:w-6 md:h-6" /> : <Icons.AlertTriangle size={22} className="md:w-6 md:h-6" />}
                                </div>
                                <h3 className="text-lg md:text-2xl font-semibold uppercase tracking-tight leading-none">{result.status}</h3>
                                <p className="text-[11px] md:text-xs font-medium uppercase tracking-wider mt-2 opacity-75">
                                    {result.status === "VALIDATED" ? "Cryptographic verification complete" : "Protocol anomalies detected"}
                                </p>

                                {result.errors && (
                                    <div className="mt-6 md:mt-8 text-left w-full space-y-3 md:space-y-4">
                                        {result.errors.map((e, i) => (
                                            <div key={i} className="flex items-start space-x-3 p-4 md:p-5 bg-white rounded-xl md:rounded-2xl border border-slate-100 shadow-inner">
                                                <Icons.AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-500" />
                                                <p className="text-xs md:text-sm font-medium leading-relaxed text-slate-700">{e}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>

            {false && (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
                {/* Main Scan Panel */}
                <div className="lg:col-span-3 space-y-8">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-xl shadow-slate-900/40 relative overflow-hidden"
                    >
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-8 md:mb-16">
                                <div className="truncate">
                                    <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-1 leading-none opacity-80">Transmission Asset</p>
                                    <h2 className="text-lg md:text-2xl font-semibold truncate mt-1 leading-none tracking-tight">DOC-{invoice.invoice_number}</h2>
                                </div>
                                <div className="p-3 bg-white/5 rounded-xl border border-white/10 shrink-0 shadow-sm">
                                    <Icons.FileSearch size={18} className="text-amber-300 animate-pulse" />
                                </div>
                            </div>

                            <div className="space-y-6 md:space-y-12">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                                    <div className="p-5 bg-white/5 rounded-2xl border border-white/5 group-hover:bg-white/10 transition-colors">
                                        <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2 leading-none opacity-80">Global Hash Identity</p>
                                        <p className="text-xs font-mono text-slate-200 break-all leading-relaxed opacity-90">sha256:7f8e...9a1b</p>
                                    </div>
                                    <div className="p-5 bg-white/5 rounded-2xl border border-white/5 group-hover:bg-white/10 transition-colors">
                                        <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2 leading-none opacity-80">Master Payload Value</p>
                                        <p className="text-xl md:text-2xl font-semibold text-white tabular-nums leading-none tracking-tight">
                                            <span className="text-[11px] opacity-60 mr-1">AED</span>
                                            {parseFloat(invoice.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </p>
                                    </div>
                                </div>

                                <AnimatePresence mode="wait">
                                    {scanning ? (
                                        <motion.div 
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="py-12 flex flex-col items-center justify-center space-y-6"
                                        >
                                            <div className="relative w-24 h-24">
                                                <div className="absolute inset-0 border-[6px] border-white/5 rounded-full"></div>
                                                <div className="absolute inset-0 border-[6px] border-amber-500 rounded-full border-t-transparent animate-spin"></div>
                                                <Icons.ShieldCheck size={24} className="absolute inset-0 m-auto text-amber-500 animate-pulse" />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-sm font-semibold uppercase tracking-wider animate-pulse">Running Diagnostic</p>
                                                <p className="text-xs text-slate-400 font-medium mt-2">Checking VAT Geometry • Verifying TRN Tokens</p>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.div 
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="space-y-6"
                                        >
                                            {invoice.status === "SENT" && !result && (
                                                <button
                                                    onClick={runValidation}
                                                    className="w-full py-3.5 md:py-4 bg-amber-500 hover:bg-amber-600 rounded-2xl text-xs font-semibold text-white uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all active:scale-[0.99] leading-none"
                                                >
                                                    Initialize Manifest Scan
                                                </button>
                                            )}

                                            {invoice.status === "VALIDATED" && (
                                                <button
                                                    onClick={sendSecurely}
                                                    disabled={processing}
                                                    className="w-full py-3.5 md:py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed rounded-2xl text-xs font-semibold text-white uppercase tracking-wider shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.99] leading-none"
                                                >
                                                    Send Securely (Peppol)
                                                </button>
                                            )}

                                            {invoice.status === "SENT_TO_PEPPOL" && (
                                                <button
                                                    onClick={markDelivered}
                                                    disabled={processing}
                                                    className="w-full py-3.5 md:py-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed rounded-2xl text-xs font-semibold text-white uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.99] leading-none"
                                                >
                                                    Confirm Delivery
                                                </button>
                                            )}

                                            {result && (
                                                <motion.div 
                                                    initial={{ scale: 0.95, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    className={`p-6 md:p-8 rounded-2xl md:rounded-3xl border shadow-lg flex flex-col items-center text-center ${
                                                        result.status === "VALIDATED" 
                                                        ? "bg-emerald-500/5 md:bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                                                        : "bg-rose-500/5 md:bg-rose-500/10 border-rose-500/20 text-rose-400"
                                                    }`}
                                                >
                                                    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center mb-5 md:mb-6 ${
                                                        result.status === "VALIDATED" ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30" : "bg-rose-500 text-white shadow-lg shadow-rose-500/30"
                                                    }`}>
                                                        {result.status === "VALIDATED" ? <Icons.CheckCircle2 size={22} className="md:w-6 md:h-6" /> : <Icons.AlertTriangle size={22} className="md:w-6 md:h-6" />}
                                                    </div>
                                                    <h3 className="text-lg md:text-2xl font-semibold uppercase tracking-tight leading-none">{result.status}</h3>
                                                    <p className="text-[11px] md:text-xs font-medium uppercase tracking-wider mt-2 opacity-75">
                                                        {result.status === "VALIDATED" ? "Cryptographic verification complete" : "Protocol anomalies detected"}
                                                    </p>
                                                    
                                                    {result.errors && (
                                                        <div className="mt-6 md:mt-8 text-left w-full space-y-3 md:space-y-4">
                                                            {result.errors.map((e, i) => (
                                                                <div key={i} className="flex items-start space-x-3 p-4 md:p-5 bg-black/40 rounded-xl md:rounded-2xl border border-white/5 shadow-inner transition-all hover:bg-black/55">
                                                                    <Icons.AlertCircle size={16} className="mt-0.5 shrink-0 text-rose-300/80" />
                                                                    <p className="text-xs md:text-sm font-medium leading-relaxed text-white/90">{e}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </motion.div>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* Background Detail */}
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />
                        <Icons.Compass size={220} className="absolute -bottom-20 -right-20 text-white/[0.02] -rotate-12" />
                    </motion.div>

                </div>

                {/* Info Sidebar */}
                <div className="lg:col-span-2 space-y-6 md:space-y-8">
                    <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-7 border border-slate-100 shadow-sm">
                        <h3 className="text-xs md:text-sm font-semibold text-slate-900 uppercase tracking-wider mb-5 md:mb-6 flex items-center space-x-2">
                           <Icons.Cpu size={16} className="text-amber-600 md:w-4 md:h-4" />
                           <span>Party Intelligence</span>
                        </h3>
                        <div className="space-y-4 md:space-y-5">
                            <div className="space-y-1">
                                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Supplier TRN</p>
                                <p className="text-xs md:text-sm font-bold text-slate-700 mt-1.5 truncate">TRN {invoice.supplier_details?.vat_number ?? invoice.supplier_trn}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Buyer TRN</p>
                                <p className="text-xs md:text-sm font-bold text-slate-700 mt-1.5 truncate">TRN {invoice.buyer_details?.vat_number ?? invoice.buyer_trn}</p>
                            </div>
                            <div className="pt-2 h-px bg-slate-50" />
                            <div className="flex items-center space-x-3 text-emerald-600">
                                <Icons.Server size={14} />
                                <span className="text-[10px] font-semibold uppercase tracking-wider leading-none">Global Validation Engine</span>
                            </div>
                        </div>
                    </div>

                    {(result?.status === "VALIDATED" || invoice.status === "DELIVERED") && (
                        <motion.button 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={() => navigate(`/asp/dashboard`)}
                            className="w-full flex items-center justify-between p-4 md:p-5 bg-slate-100 border border-slate-200 rounded-2xl group hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                        >
                            <div className="text-left">
                                <p className="text-[10px] font-semibold uppercase tracking-wider opacity-50 leading-none">Workflow Control</p>
                                <p className="text-sm md:text-base font-semibold tracking-tight mt-1.5 leading-none">Gate Release</p>
                            </div>
                            <div className="w-9 h-9 md:w-10 md:h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 shadow-sm group-hover:bg-amber-500 group-hover:text-white transition-all shrink-0">
                                <Icons.ArrowRight size={18} className="md:w-4 md:h-4" />
                            </div>
                        </motion.button>
                    )}
                </div>
            </div>
            )}

            {/* Invoice Details */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden">
                <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/20">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
                        <div className="space-y-1.5 truncate w-full">
                            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Invoice Details</p>
                            <h3 className="text-lg md:text-2xl font-semibold text-slate-900 leading-none tracking-tight truncate mt-1">
                                DOC-{invoice.invoice_number}
                            </h3>
                        </div>
                        <div className="px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider shadow-sm leading-none shrink-0 bg-slate-900 text-white">
                            {invoice.status}
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 border-b border-slate-100">
                    <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Supplier</p>
                        <p className="text-sm font-semibold text-slate-900 truncate">{invoice.supplier_details?.company_name || "N/A"}</p>
                        <p className="text-xs font-medium text-slate-500 truncate">TRN {invoice.supplier_details?.vat_number || invoice.supplier_trn || "N/A"}</p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Buyer</p>
                        <p className="text-sm font-semibold text-slate-900 truncate">{invoice.buyer_details?.company_name || "N/A"}</p>
                        <p className="text-xs font-medium text-slate-500 truncate">TRN {invoice.buyer_details?.vat_number || invoice.buyer_trn || "N/A"}</p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Invoice Date</p>
                        <p className="text-sm font-medium text-slate-700 font-mono">
                            {new Date(invoice.invoice_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                    </div>
                    <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Amounts</p>
                        <p className="text-sm font-semibold text-slate-900">
                            AED {parseFloat(invoice.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                        <p className="text-xs font-medium text-slate-500">
                            VAT AED {parseFloat(invoice.vat_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-6 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Item</th>
                                <th className="hidden sm:table-cell px-6 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Qty</th>
                                <th className="px-6 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Unit Price</th>
                                <th className="px-6 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">VAT</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {(items || []).map((item, i) => {
                                const nums = getItemNumbers(item);
                                const description = item.description || item.product_name || "Item";
                                return (
                                    <tr key={i} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-6 md:px-8 py-4">
                                            <p className="text-sm font-semibold text-slate-900">{description}</p>
                                        </td>
                                        <td className="hidden sm:table-cell px-6 md:px-8 py-4 text-center text-sm font-semibold text-slate-600">{nums.quantity}</td>
                                        <td className="px-6 md:px-8 py-4 text-right text-sm font-semibold text-slate-700">
                                            AED {nums.unitPrice.toLocaleString()}
                                        </td>
                                        <td className="px-6 md:px-8 py-4 text-right text-sm font-semibold text-amber-700">
                                            AED {nums.vatAmount.toLocaleString()}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
