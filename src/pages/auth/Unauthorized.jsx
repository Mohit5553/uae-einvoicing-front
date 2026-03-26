import React from "react";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Unauthorized() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-rose-100/50 blur-[120px] rounded-full"></div>
            
            <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/70 border border-slate-100 text-center relative z-10"
            >
                <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500 mx-auto mb-6 shadow-inner">
                    <Icons.ShieldAlert size={28} />
                </div>
                
                <h2 className="text-2xl font-semibold text-slate-900 tracking-tight leading-none mb-3">
                    Access Denied
                </h2>
                
                <p className="text-slate-600 font-medium text-sm leading-relaxed mb-8 max-w-xs mx-auto">
                    Your security clearance does not allow access to this secured area.
                </p>

                <button 
                    onClick={() => navigate("/")}
                    className="w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-semibold uppercase tracking-wider shadow-lg hover:bg-black transition-colors active:scale-[0.99] flex items-center justify-center space-x-3 group"
                >
                    <Icons.ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Return to Safety</span>
                </button>
            </motion.div>
        </div>
    );
}
