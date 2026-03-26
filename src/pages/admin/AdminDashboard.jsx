import React, { useEffect, useState } from "react";
import { fetchAdminStats, fetchAllUsers, fetchAllInvoices } from "../../api/admin.api";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [recentInvoices, setRecentInvoices] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([
            fetchAdminStats(),
            fetchAllUsers(),
            fetchAllInvoices()
        ])
            .then(([statsData, usersData, invoicesData]) => {
                setStats(statsData || { users: 0, invoices: 0, validated: 0, rejected: 0, trends: [] });
                setUsers(Array.isArray(usersData) ? usersData : []);
                setRecentInvoices(Array.isArray(invoicesData) ? invoicesData.slice(0, 5) : []);
            })
            .catch((err) => {
                console.error("Admin dashboard load error:", err);
                setStats({ users: 0, invoices: 0, validated: 0, rejected: 0, trends: [] });
                setUsers([]);
                setRecentInvoices([]);
            });
    }, []);

    if (!stats) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Analyzing Ecosystem...</p>
            </div>
        );
    }

    const cards = [
        { title: "System Users", value: stats.users, icon: "Users", color: "from-blue-600 to-indigo-600", change: "+5.2%", label: "Total Users" },
        { title: "Protocol Traffic", value: stats.invoices, icon: "Activity", color: "from-violet-600 to-fuchsia-600", change: "+12.8%", label: "Total Invoices" },
        { title: "Compliance Pass", value: stats.validated, icon: "ShieldCheck", color: "from-emerald-500 to-teal-600", change: "99.2%", label: "Validated" },
        { title: "Anomaly Det.", value: stats.rejected, icon: "ShieldAlert", color: "from-rose-500 to-orange-600", change: "0.8%", label: "Rejected" },
    ];

    return (
        <div className="space-y-10 animate-fade-in pb-20">
            {/* Intelligent Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 px-2 mt-4 md:mt-0 relative z-10">
                <div className="space-y-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-indigo-100 shadow-sm self-start leading-none">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></div>
                        <span>Real-time Ledger Active</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Dashboard</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Central command for e-invoicing protocols, entity compliance, and participant activity across the UAE economic zone.</p>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="h-12 w-[1px] bg-slate-100 hidden lg:block"></div>
                    <div 
                        className="flex -space-x-3 cursor-pointer hover:translate-x-1 transition-transform"
                        onClick={() => navigate('/admin/users')}
                    >
                        {users.slice(0, 4).map((u, i) => (
                            <div key={u.id} className="w-9 h-9 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-semibold text-slate-700 shadow-sm uppercase overflow-hidden">
                                {u.name ? u.name.charAt(0) : 'U'}
                            </div>
                        ))}
                        {stats.users > 4 && (
                            <div className="w-9 h-9 rounded-full border-2 border-white bg-indigo-600 flex items-center justify-center text-[10px] font-semibold text-white shadow-sm">
                                +{stats.users - 4}
                            </div>
                        )}
                    </div>
                    <button 
                        onClick={() => navigate('/admin/companies')}
                        className="bg-white border border-slate-100 p-2.5 rounded-xl text-slate-400 hover:text-indigo-600 transition-colors shadow-sm active:scale-95"
                    >
                        <Icons.Settings size={18} />
                    </button>
                </div>
            </div>

            {/* Kinetic High-Level Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {cards.map((card, idx) => {
                    const Icon = Icons[card.icon];
                    return (
                        <motion.div
                            key={card.title}
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white/60 backdrop-blur-xl rounded-2xl p-5 border border-white/60 shadow-lg shadow-slate-200/40 relative overflow-hidden group cursor-default"
                        >
                            <div className="relative z-10">
                                <div className="w-11 h-11 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform mb-5 border-2 border-white">
                                    <Icon size={18} className="text-white" />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-0.5">{card.title}</p>
                                    <div className="flex items-baseline justify-between pt-1">
                                        <h3 className="text-2xl font-semibold text-slate-900 tracking-tight leading-none tabular-nums">{card.value.toLocaleString()}</h3>
                                    </div>
                                    <div className="flex items-center justify-between pt-4 border-t border-slate-100/50">
                                        <p className="text-[11px] font-medium text-slate-500 opacity-80">{card.label}</p>
                                        <span className={`text-[11px] font-semibold px-3 py-1 rounded-full shadow-sm ${card.title === 'Anomaly Det.' ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'}`}>
                                            {card.change}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <Icons.Zap size={100} className="absolute -top-10 -right-10 text-slate-900/5 rotate-12 group-hover:scale-150 transition-transform duration-1000" />
                        </motion.div>
                    );
                })}
            </div>

            {/* Strategic Visualization Layer */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-xl shadow-slate-200/40 relative overflow-hidden group">
                    <div className="relative z-10 flex flex-col h-full">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 md:mb-12">
                            <div>
                                <h2 className="text-lg md:text-xl font-semibold tracking-tight">Transmission Volume</h2>
                                <p className="text-slate-300 text-xs md:text-sm mt-1">Global invoice throughput across participants.</p>
                            </div>
                            <div className="flex space-x-1 sm:space-x-2 bg-slate-800 p-1 md:p-1.5 rounded-xl self-start sm:self-auto">
                                <button className="px-3 py-1.5 bg-indigo-600 text-[11px] font-semibold rounded-lg">LIVE</button>
                                <button className="px-3 py-1.5 text-slate-300 text-[11px] font-semibold hover:text-white transition-colors">HISTORIC</button>
                            </div>
                        </div>
                        
                        <div className="flex-1 min-h-[240px] md:min-h-[280px] flex items-center justify-center border border-slate-800 rounded-2xl bg-slate-800/30 backdrop-blur-sm relative group-hover:border-slate-700 transition-colors">
                            <div className="text-center w-full px-4 md:px-10">
                                <div className="flex justify-between items-end h-32 w-full max-w-lg mx-auto">
                                    {(() => {
                                        const trendData = stats.trends?.length > 0 ? stats.trends : [
                                            { count: 10 }, { count: 20 }, { count: 15 }, { count: 30 }, { count: 25 }, { count: 40 }, { count: 35 }
                                        ];
                                        const maxCount = Math.max(...trendData.map(t => t.count), 1);
                                        return trendData.map((t, i) => {
                                            const h = (t.count / maxCount) * 100;
                                            return (
                                                <div key={t._id || i} className="flex flex-col items-center space-y-2 flex-1">
                                                    <motion.div 
                                                        initial={{ height: 0 }}
                                                        animate={{ height: `${Math.max(h, 8)}%` }}
                                                        transition={{ delay: i * 0.05, duration: 1 }}
                                                        className={`w-4 sm:w-6 rounded-t-xl ${i === trendData.length - 1 ? 'bg-indigo-400 shadow-xl shadow-indigo-500/40' : 'bg-slate-500'}`}
                                                    />
                                                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider truncate w-12 text-center">
                                                        {t._id ? t._id.split('-').slice(1).join('/') : `D${i + 1}`}
                                                    </p>
                                                </div>
                                            );
                                        });
                                    })()}
                                </div>
                                <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mt-6">
                                    {stats.trends?.length > 0 ? "Dynamic Transmission Analysis active" : "Sample trend (add invoices to see live data)"}
                                </p>
                            </div>
                        </div>
                    </div>
                    {/* Decorative Background Elements */}
                    <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-indigo-600/10 rounded-full blur-[100px]" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-10 pointer-events-none" 
                        style={{backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '24px 24px'}} 
                    />
                </div>

                    <div className="space-y-10 flex flex-col justify-between">
                        <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-200/60 relative overflow-hidden group h-full">
                            <div className="relative z-10 space-y-8">
                                <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner group-hover:rotate-12 transition-transform duration-500">
                                    <Icons.Crown size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold leading-tight">Elite Compliance Status</h3>
                                    <p className="text-indigo-100 text-sm mt-3 leading-relaxed font-medium">Your organization currently maintains a 99.8% compliance rating across the ZATCA & UAE FTA frameworks.</p>
                                </div>
                                <button className="w-full py-3.5 bg-white text-indigo-700 rounded-2xl font-semibold text-xs uppercase tracking-wider hover:bg-slate-50 active:scale-95 transition-all">
                                    View Full Audit
                                </button>
                            </div>
                            <Icons.Activity size={180} className="absolute -bottom-10 -right-10 text-white/10" />
                        </div>
                </div>
            </div>
            {/* Recent Network Activity Section */}
            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <div>
                        <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Recent Network Activity</h2>
                        <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider mt-1">Live data ingestion from transmission nodes</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50/50">
                                    <th className="px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Invoice</th>
                                    <th className="hidden sm:table-cell px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Supplier</th>
                                    <th className="px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                                    <th className="px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {recentInvoices.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-8 py-20 text-center">
                                            <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider">No recent transmissions detected</p>
                                            <p className="text-slate-500 text-xs mt-2">Invoices will appear here once suppliers create and send them to the network.</p>
                                        </td>
                                    </tr>
                                ) : recentInvoices.map((inv, idx) => (
                                    <tr 
                                        key={inv._id || inv.id} 
                                        className="group hover:bg-slate-50 transition-colors cursor-pointer"
                                        onClick={() => navigate(`/admin/invoice/${inv._id || inv.id}`)}
                                    >
                                        <td className="px-5 md:px-8 py-5 md:py-6">
                                            <div className="flex items-center space-x-3 md:space-x-4">
                                                <div className="w-9 h-9 md:w-10 md:h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 border border-indigo-100 group-hover:scale-110 transition-transform shrink-0">
                                                    <Icons.FileText size={18} />
                                                </div>
                                                <div className="truncate">
                                                    <p className="text-xs md:text-sm font-semibold text-slate-900 truncate">#{inv.invoice_number}</p>
                                                    <p className="text-[11px] font-medium text-slate-500 mt-0.5 whitespace-nowrap">{new Date(inv.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="hidden sm:table-cell px-5 md:px-8 py-6">
                                            <p className="text-sm font-semibold text-slate-700 truncate max-w-[150px]">{inv.supplier_details?.company_name || 'Unknown'}</p>
                                        </td>
                                        <td className="px-5 md:px-8 py-6 text-center">
                                            <span className={`inline-flex px-3 py-1.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider ${
                                                inv.status === 'VALIDATED' ? 'bg-emerald-50 text-emerald-600' : 
                                                inv.status === 'REJECTED' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                                            }`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td className="px-5 md:px-8 py-6 text-right whitespace-nowrap">
                                            <p className="text-sm font-semibold text-slate-900 tracking-tight">AED {inv.total_amount?.toLocaleString()}</p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

