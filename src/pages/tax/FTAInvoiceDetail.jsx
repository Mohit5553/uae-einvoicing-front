import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchInvoiceById } from "../../api/invoice.api";
import * as Icons from "lucide-react";

export default function FTAInvoiceDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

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
                    <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Loading Registry...</p>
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
        <div className="max-w-6xl mx-auto pb-20 animate-fade-in">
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
                <div className="px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider shadow-sm leading-none bg-emerald-600 text-white">
                    {invoice.status}
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden">
                <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/20">
                    <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Invoice</p>
                        <h2 className="text-lg md:text-2xl font-semibold text-slate-900 leading-none tracking-tight">
                            DOC-{invoice.invoice_number}
                        </h2>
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
                                        <td className="px-6 md:px-8 py-4 text-right text-sm font-semibold text-emerald-700">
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
