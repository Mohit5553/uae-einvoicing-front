import React from "react";
import { NavLink } from "react-router-dom";
import { sidebarConfig } from "../../config/sidebar.config";
import { jwtDecode } from "jwt-decode";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";

export default function Sidebar({ onClose }) {
    const token = localStorage.getItem("token");
    const role = token ? jwtDecode(token).role : null;
    const menu = sidebarConfig[role] || [];

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 rounded-xl text-[12px] font-semibold tracking-wide transition-colors duration-200
     ${isActive 
        ? "bg-slate-900 text-white shadow-sm border border-slate-900" 
        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-100"}`;

    return (
        <aside className="w-[280px] sm:w-[300px] bg-white border-r border-slate-100 h-screen sticky top-0 px-5 py-6 sm:px-6 sm:py-8 flex flex-col overflow-y-auto shrink-0 relative shadow-lg shadow-slate-200/40">
            {/* Mobile Close Button */}
            <button 
                onClick={onClose}
                className="absolute top-5 right-5 sm:top-6 sm:right-6 p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-xl lg:hidden transition-all shadow-sm active:scale-95"
            >
                <Icons.X size={18} />
            </button>

            <div className="mb-8 sm:mb-10">
                <div className="flex items-center space-x-4">
                    <div className="w-11 h-11 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-200 transition-transform cursor-pointer">
                        <Icons.Zap size={22} fill="white" />
                    </div>
                    <div>
                        <h3 className="text-lg font-extrabold text-slate-900 tracking-tight leading-none">UAE-PRO</h3>
                        <p className="text-[10px] uppercase tracking-wider text-indigo-600 font-bold mt-1 leading-none opacity-70">{role || "Alpha"} CORE</p>
                    </div>
                </div>
            </div>

            <nav className="space-y-1.5 flex-1">
                {menu.map((item, idx) => {
                    const IconComponent = Icons[item.icon] || Icons.Circle;
                    return (
                        <motion.div
                            key={item.path}
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: idx * 0.05 }}
                        >
                            <NavLink to={item.path} className={linkClass} onClick={() => window.innerWidth < 1024 && onClose()}>
                                <IconComponent size={16} strokeWidth={2.25} />
                                <span>{item.label}</span>
                            </NavLink>
                        </motion.div>
                    );
                })}
            </nav>

            <div className="mt-8 pt-6 border-t border-slate-100 space-y-4">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Network</p>
                    <div className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[11px] font-semibold text-emerald-700">Secure Node @ DXB-3</span>
                    </div>
                </div>

                <button
                    onClick={() => {
                        localStorage.clear();
                        window.location.href = "/login";
                    }}
                    className="flex items-center justify-between w-full px-4 py-3 text-[12px] font-semibold tracking-wide text-rose-600 hover:bg-rose-50 rounded-xl transition-colors group"
                >
                    <div className="flex items-center space-x-3">
                        <Icons.LogOut size={16} className="group-hover:translate-x-0.5 transition-transform" />
                        <span>Sign out</span>
                    </div>
                    <Icons.ChevronRight size={14} className="opacity-40" />
                </button>
            </div>
        </aside>
    );
}
