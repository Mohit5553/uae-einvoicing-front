import React, { useEffect, useState } from "react";
import { fetchDashboardStats, fetchInvoices } from "../../api/invoice.api";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";
import { toast } from "react-hot-toast";

export default function SupplierDashboard() {
    const [stats, setStats] = useState(null);
    const [recentInvoices, setRecentInvoices] = useState([]);
    const navigate = useNavigate();
    
    useEffect(() => {
        const loadActivity = async () => {
            try {
                const data = await fetchDashboardStats();
                setStats(data);
                // Assume stats includes recent list or fetch separately
                // Since our current stats only return counts, let's fetch list separately if needed
                // For now, I'll fetch real invoices to populate the stream
                const invList = await fetchInvoices();
                setRecentInvoices(invList.slice(0, 5));
            } catch (err) {
                console.error(err);
            }
        };
        loadActivity();
    }, []);

    if (!stats) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-teal-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-teal-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Initializing Hub...</p>
            </div>
        );
    }

    const cards = [
        { title: "Network Registry", value: stats.total, icon: "Database", color: "from-teal-500 to-cyan-600", label: "Total Invoices", filter: "ALL" },
        { title: "Draft State", value: stats.created, icon: "PenTool", color: "from-blue-500 to-indigo-600", label: "Created", filter: "CREATED" },
        { title: "Sync Validated", value: stats.validated, icon: "CheckCircle2", color: "from-emerald-500 to-teal-600", label: "Validated", filter: "VALIDATED" },
        { title: "Transit Mode", value: stats.sent, icon: "Send", color: "from-amber-400 to-orange-500", label: "Sent", filter: "SENT" },
        { title: "Settled Ledger", value: stats.accepted, icon: "BadgeCheck", color: "from-green-500 to-emerald-600", label: "Accepted", filter: "ACCEPTED" },
        { title: "Fault Detection", value: stats.rejected, icon: "AlertOctagon", color: "from-rose-500 to-pink-600", label: "Rejected", filter: "REJECTED" },
    ];

    return (
        <div className="space-y-10 animate-fade-in pb-20 px-2 lg:px-4">
             {/* Dynamic Header */}
             <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-8 mt-4 md:mt-0">
                <div className="space-y-3 px-2">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-teal-100 shadow-sm leading-none">
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></div>
                        <span>Protocol v4.2 Secured</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Dashboard</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Create, send, and track your e-invoices.</p>
                </div>
                
                <div className="flex bg-white/70 backdrop-blur-md self-start lg:self-end border border-slate-100 p-1 rounded-xl shadow-sm w-full lg:w-auto overflow-hidden">
                    <div className="flex-1 lg:flex-none px-4 py-2 border-r border-slate-100 last:border-none">
                        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider leading-none">Active TRN</p>
                        <p className="text-sm font-semibold text-slate-900 mt-1 leading-none truncate">987 654 321 000</p>
                    </div>
                    <div className="flex-1 lg:flex-none px-4 py-2 last:border-none">
                        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider leading-none">System Status</p>
                        <div className="flex items-center space-x-1.5 mt-1">
                            <Icons.ShieldCheck size={14} className="text-emerald-500 shrink-0" />
                            <p className="text-sm font-semibold text-emerald-700 leading-none whitespace-nowrap">ALIGNED</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Grid Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 md:gap-5">
                {cards.map((card, idx) => {
                    const Icon = Icons[card.icon];
                    return (
                        <motion.button
                            key={card.title}
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: idx * 0.05 }}
                            onClick={() => navigate(`/supplier/invoices?status=${card.filter}`)}
                            className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm relative overflow-hidden group cursor-pointer text-left"
                        >
                            <div className="relative z-10 flex flex-col h-full">
                                <div className={`w-10 h-10 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform mb-4`}>
                                    <Icon size={16} />
                                </div>
                                <div className="space-y-1 mt-auto">
                                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{card.title}</p>
                                    <h3 className="text-lg md:text-2xl font-semibold text-slate-900 tracking-tight leading-none tabular-nums">{card.value}</h3>
                                    <p className="text-[11px] font-medium text-slate-500 pt-0.5 opacity-80">{card.label}</p>
                                </div>
                            </div>
                            <div className="absolute top-0 right-0 p-4 opacity-[0.02] group-hover:opacity-10 transition-opacity">
                                <Icon size={48} className="md:w-16 md:h-16" />
                            </div>
                        </motion.button>
                    );
                })}
            </div>

            {/* Secondary Actions / Activity */}
             <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-8">
                <div className="lg:col-span-3 bg-slate-900 p-6 md:p-8 rounded-2xl text-white shadow-xl shadow-slate-200/40 overflow-hidden relative group">
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8 md:mb-10">
                            <div>
                                <h3 className="text-lg md:text-xl font-semibold tracking-tight">Transmission Stream</h3>
                                <p className="text-slate-300 text-xs font-medium mt-1">Global Event Log Core</p>
                            </div>
                            <button className="bg-white/10 hover:bg-white/20 p-2.5 rounded-xl transition-colors shrink-0 shadow-sm">
                                <Icons.Activity size={16} className="text-teal-300" />
                            </button>
                        </div>
                        
                        <div className="space-y-4 md:space-y-8">
                            {recentInvoices.length === 0 ? (
                                <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/10">
                                    <Icons.Inbox size={28} className="mx-auto text-slate-600 mb-4 opacity-30" />
                                    <p className="text-slate-400 text-xs font-medium">Waiting for ingress traffic...</p>
                                </div>
                            ) : recentInvoices.map((inv, i) => (
                                <div key={inv.id} className="flex items-center justify-between py-3 md:py-4 border-b border-white/5 last:border-none group/item">
                                    <div className="flex items-center space-x-3 md:space-x-5 min-w-0">
                                        <div className="w-8 h-8 md:w-12 md:h-12 bg-white/5 rounded-lg md:rounded-2xl flex items-center justify-center border border-white/10 group-hover/item:border-teal-500/50 transition-all duration-500 shrink-0 shadow-inner">
                                            <Icons.FileText size={14} className="text-slate-400 md:w-5 md:h-5" />
                                        </div>
                                        <div className="truncate">
                                            <p className="text-sm font-semibold truncate leading-none">INV-{inv.invoice_number}</p>
                                            <div className="flex items-center space-x-2 mt-1.5 overflow-hidden">
                                                <span className="text-[8px] md:text-[10px] bg-white/10 px-2 py-0.5 rounded text-teal-400 font-bold uppercase tracking-tight">{inv.status}</span>
                                                <p className="text-xs text-slate-300 font-medium truncate">
                                                  {inv.buyer_details?.company_name || 'Generic Buyer'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0 ml-4">
                                        <p className="text-sm md:text-base font-semibold text-teal-300 leading-none">
                                            <span className="text-[11px] opacity-70 mr-1">AED</span>
                                            {inv.total_amount.toLocaleString()}
                                        </p>
                                        <p className="text-[11px] text-slate-400 font-medium mt-1.5 opacity-80">
                                            {new Date(inv.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl p-6 md:p-8 text-white shadow-xl shadow-teal-200 flex flex-col justify-between group overflow-hidden relative text-center lg:text-left min-h-[280px] md:min-h-0">
                    <div className="relative z-10 px-2">
                        <div className="w-11 h-11 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mx-auto lg:mx-0 shadow-inner group-hover:scale-105 transition-transform">
                            <Icons.Zap size={18} />
                        </div>
                        <h3 className="text-lg md:text-xl font-semibold mt-6 leading-none tracking-tight">Compliance Audit</h3>
                        <p className="text-teal-50 text-sm mt-3 leading-relaxed font-medium opacity-90">Verify transmission endpoints against ZATCA-2024 industrial standards.</p>
                    </div>
                    <button 
                        onClick={() => toast.success("Compliance scan initiated...")}
                        className="relative z-10 w-full py-3 bg-white text-teal-700 rounded-xl font-semibold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-teal-800/20 active:scale-[0.99] mt-6"
                    >
                        Execute Health Check
                    </button>
                    <Icons.Shield size={160} className="absolute -bottom-10 -right-10 text-white/10 rotate-12 md:w-[240px] md:h-[240px] transition-transform group-hover:rotate-0 duration-700" />
                </div>
            </div>
        </div>
    );
}
