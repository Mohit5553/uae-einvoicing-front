import React, { useEffect, useState } from "react";
import { Outlet, useLocation, Link, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";
import { fetchNotifications, markAllAsRead, markRead } from "../../api/notification.api";
import { searchGlobal } from "../../api/admin.api";
import { clearAuth, getDecodedToken, hasValidToken } from "../../utils/auth";

export default function ProtectedLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    const [showNotifications, setShowNotifications] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState({ invoices: [], users: [] });
    const [searching, setSearching] = useState(false);

    const decodedToken = token ? getDecodedToken() : null;
    let role = "";
    let userName = "User";
    if (decodedToken && hasValidToken()) {
        role = decodedToken.role;
        userName = localStorage.getItem("name") || decodedToken.name || "Administrator";
    }

    const segments = location.pathname.split("/").filter(Boolean);

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (!token || !decodedToken || !hasValidToken()) {
            clearAuth();
            window.location.href = "/login";
        }
    }, [decodedToken, token]);

    useEffect(() => {
        loadNotifications();
        const interval = setInterval(loadNotifications, 60000);
        return () => clearInterval(interval);
    }, []);

    const loadNotifications = async () => {
        try {
            const data = await fetchNotifications();
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.is_read).length);
        } catch (err) {
            console.error("Failed to load notifications");
        }
    };

    const handleMarkAllRead = async () => {
        await markAllAsRead();
        loadNotifications();
    };

    const handleMarkSingleRead = async (id) => {
        await markRead(id);
        loadNotifications();
    };

    useEffect(() => {
        if (!searchQuery) {
            setSearchResults({ invoices: [], users: [] });
            return;
        }
        const delay = setTimeout(async () => {
            setSearching(true);
            try {
                const results = await searchGlobal(searchQuery);
                setSearchResults(results);
            } catch (err) {
                console.error("Search error:", err);
            } finally {
                setSearching(false);
            }
        }, 300);
        return () => clearTimeout(delay);
    }, [searchQuery]);

    return (
        <>
            <div className="h-screen flex overflow-hidden bg-slate-50/30">
                <div className={`fixed inset-0 z-40 lg:relative lg:z-0 lg:flex transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} transition-transform duration-300 ease-in-out`}>
                    <div className="fixed inset-0 bg-slate-900/50 lg:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>
                    <Sidebar onClose={() => setIsMobileMenuOpen(false)} />
                </div>

                <div className="flex-1 flex flex-col min-w-0 h-full relative">
                    <header className="min-h-16 bg-white border-b border-slate-100 flex items-center justify-between gap-4 px-3 sm:px-4 md:px-6 py-3 shrink-0 z-30 relative shadow-sm">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                            <button
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="p-2 -ml-2 lg:hidden text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors"
                            >
                                <Icons.Menu size={22} />
                            </button>
                            <div className="flex flex-col min-w-0">
                                <nav className="hidden sm:flex items-center space-x-2 text-[11px] font-medium text-slate-400 mb-1">
                                    <Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link>
                                    {segments.map((seg, i) => (
                                        <React.Fragment key={i}>
                                            <Icons.ChevronRight size={12} className="text-slate-300" />
                                            <span className={i === segments.length - 1 ? "text-indigo-600 font-bold capitalize" : "capitalize"}>
                                                {seg.replace(/-/g, ' ')}
                                            </span>
                                        </React.Fragment>
                                    ))}
                                </nav>
                                <h2 className="text-base sm:text-lg font-semibold text-slate-900 capitalize leading-tight tracking-tight truncate">
                                    {segments[segments.length - 1]?.length > 20
                                        ? "Document Detail"
                                        : (segments[segments.length - 1]?.replace(/-/g, ' ') || "Dashboard")}
                                </h2>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                            <div className="hidden md:flex items-center gap-2 pr-4 border-r border-slate-100">
                                <div className="relative">
                                    <button
                                        onClick={() => setShowNotifications(!showNotifications)}
                                        className="p-2 rounded-xl hover:bg-slate-100 transition-colors relative group"
                                    >
                                        <Icons.Bell size={18} className={showNotifications ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-600"} />
                                        {unreadCount > 0 && (
                                            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                                        )}
                                    </button>

                                    <AnimatePresence>
                                        {showNotifications && (
                                            <>
                                                <div className="fixed inset-0 z-10" onClick={() => setShowNotifications(false)}></div>
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-20 overflow-hidden"
                                                >
                                                    <div className="p-4 border-b border-slate-50 flex justify-between items-center">
                                                        <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
                                                        {unreadCount > 0 && (
                                                            <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-semibold">{unreadCount} NEW</span>
                                                        )}
                                                    </div>
                                                    <div className="max-h-80 overflow-y-auto">
                                                        {notifications.length === 0 ? (
                                                            <div className="p-8 text-center text-slate-400 text-xs font-medium">
                                                                No notifications yet
                                                            </div>
                                                        ) : (
                                                            notifications.map(n => (
                                                                <div
                                                                    key={n._id}
                                                                    onClick={() => handleMarkSingleRead(n._id)}
                                                                    className={`p-3 hover:bg-slate-50 cursor-pointer transition-colors border-b border-slate-50 last:border-0 ${!n.is_read ? 'bg-indigo-50/30' : ''}`}
                                                                >
                                                                    <p className="text-xs font-semibold text-slate-900 mb-0.5">{n.title}</p>
                                                                    <p className="text-xs text-slate-600 font-medium leading-relaxed">{n.message}</p>
                                                                    <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                                                                        {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                    </p>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={handleMarkAllRead}
                                                        className="w-full py-2.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
                                                    >
                                                        Mark All as Read
                                                    </button>
                                                </motion.div>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>

                                <button
                                    onClick={() => setShowSearch(true)}
                                    className="p-2 rounded-xl hover:bg-slate-100 transition-colors group"
                                >
                                    <Icons.Search size={18} className="text-slate-400 group-hover:text-indigo-600" />
                                </button>
                            </div>

                            <div className="flex items-center space-x-2 sm:space-x-3 bg-slate-50 px-2 sm:px-3 py-1.5 rounded-xl border border-slate-100">
                                <div className="text-right hidden sm:block">
                                    <p className="text-xs font-semibold text-slate-900 leading-none">{userName}</p>
                                    <p className="text-[10px] text-slate-400 font-medium leading-tight mt-0.5">{role}</p>
                                </div>
                                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-tr from-indigo-600 to-indigo-400 rounded-lg flex items-center justify-center text-white text-sm font-bold shadow-sm shadow-indigo-100 uppercase">
                                    {userName.charAt(0)}
                                </div>
                            </div>
                        </div>
                    </header>

                    <AnimatePresence>
                        {showSearch && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-3 sm:px-4"
                                onClick={() => setShowSearch(false)}
                            >
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0, y: -20 }}
                                    animate={{ scale: 1, opacity: 1, y: 0 }}
                                    exit={{ scale: 0.9, opacity: 0, y: -20 }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="bg-white w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden"
                                >
                                    <div className="p-4 border-b border-slate-100 flex items-center space-x-3">
                                        <Icons.Search size={20} className="text-indigo-600" />
                                        <input
                                            autoFocus
                                            placeholder="Search invoices, users, or TRN numbers..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="flex-1 bg-transparent border-none outline-none text-base font-medium text-slate-900 placeholder:text-slate-300"
                                        />
                                        <button
                                            onClick={() => setShowSearch(false)}
                                            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                                        >
                                            <Icons.X size={18} className="text-slate-400" />
                                        </button>
                                    </div>
                                    <div className="p-6 sm:p-8 bg-slate-50/50 min-h-[260px] max-h-[500px] overflow-y-auto">
                                        {searching ? (
                                            <div className="flex flex-col items-center justify-center py-20">
                                                <Icons.Loader2 size={28} className="animate-spin text-indigo-600 mb-4" />
                                                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Scanning Network...</p>
                                            </div>
                                        ) : searchQuery && (searchResults.invoices.length > 0 || searchResults.users.length > 0) ? (
                                            <div className="space-y-8">
                                                {searchResults.invoices.length > 0 && (
                                                    <div className="space-y-4">
                                                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2">Invoice Records</p>
                                                        <div className="space-y-2">
                                                            {searchResults.invoices.map(inv => (
                                                                <div
                                                                    key={inv.id}
                                                                    onClick={() => {
                                                                        setShowSearch(false);
                                                                        setSearchQuery("");
                                                                        navigate(`/admin/invoice/${inv.id}`);
                                                                    }}
                                                                    className="bg-white p-3 rounded-xl border border-slate-100 flex items-center justify-between group cursor-pointer hover:border-indigo-200 hover:shadow-sm transition-colors"
                                                                >
                                                                    <div className="flex items-center space-x-3">
                                                                        <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                                                                            <Icons.FileText size={18} />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-xs font-semibold text-slate-900">#{inv.invoice_number}</p>
                                                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{inv.supplier}</p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-right flex items-center space-x-4">
                                                                        <div className="hidden sm:block">
                                                                            <p className="text-xs font-semibold text-slate-900 leading-none">AED {inv.total_amount?.toLocaleString()}</p>
                                                                            <p className="text-[9px] font-semibold text-indigo-500 uppercase mt-1 tracking-tight">{inv.status}</p>
                                                                        </div>
                                                                        <Icons.ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-600 transition-colors" />
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {searchResults.users.length > 0 && (
                                                    <div className="space-y-4">
                                                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2">Users</p>
                                                        <div className="space-y-2">
                                                            {searchResults.users.map(u => (
                                                                <div
                                                                    key={u.id}
                                                                    onClick={() => {
                                                                        setShowSearch(false);
                                                                        setSearchQuery("");
                                                                        navigate(`/admin/users`);
                                                                    }}
                                                                    className="bg-white p-3 rounded-xl border border-slate-100 flex items-center justify-between group cursor-pointer hover:border-indigo-200 hover:shadow-sm transition-colors"
                                                                >
                                                                    <div className="flex items-center space-x-3">
                                                                        <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
                                                                            <Icons.User size={18} />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-xs font-semibold text-slate-900">{u.name}</p>
                                                                            <p className="text-[10px] text-slate-400 font-semibold">{u.email}</p>
                                                                        </div>
                                                                    </div>
                                                                    <span className="px-2.5 py-1 bg-slate-100 text-[9px] font-semibold text-slate-700 rounded-lg uppercase tracking-wider">{u.role}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : searchQuery ? (
                                            <div className="flex flex-col items-center justify-center py-20 opacity-40">
                                                <Icons.Inbox size={40} className="text-slate-300 mb-2" />
                                                <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">No results found</p>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-20 opacity-40">
                                                <Icons.Command size={40} className="text-slate-300 mb-2" />
                                                <p className="text-xs font-semibold text-slate-400">Type to search...</p>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <main className="flex-1 overflow-y-auto p-3 sm:p-5 md:p-8 bg-slate-50/50">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={location.pathname}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -20, opacity: 0 }}
                                transition={{ duration: 0.3, ease: "easeOut" }}
                                className="max-w-7xl mx-auto"
                            >
                                <Outlet />
                            </motion.div>
                        </AnimatePresence>
                    </main>
                </div>
            </div>
        </>
    );
}
