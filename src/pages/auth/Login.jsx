import React, { useState } from "react";
import { login } from "../../api/auth.api";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";
import toast from "react-hot-toast";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await login(email.trim(), password);
            localStorage.setItem("token", res.token);
            localStorage.setItem("name", res.name);

            const redirects = {
                ADMIN: "/admin/dashboard",
                SUPPLIER: "/supplier/dashboard",
                ASP: "/asp/dashboard",
                BUYER: "/buyer/dashboard",
                FTA: "/tax/reports"
            };

            if (redirects[res.role]) {
                toast.success(`Welcome back, ${res.name}`, {
                    style: { borderRadius: '20px', background: '#0f172a', color: '#fff', fontSize: '12px', fontWeight: 'bold' }
                });
                navigate(redirects[res.role]);
            } else {
                toast.error("Unauthorized role access");
            }
        } catch (err) {
            const message =
                err?.response?.data?.message ||
                "Authentication check failed. Please verify credentials.";
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden font-sans">
            {/* Ambient Background */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-200/40 blur-[150px] rounded-full animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-100/40 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>

            <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 p-6 sm:p-8 relative z-10">

                {/* Visual Side */}
                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="hidden lg:flex flex-col justify-center space-y-12"
                >
                    <div className="flex items-center space-x-3 group cursor-default">
                        <div className="w-11 h-11 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg shadow-slate-200 group-hover:scale-105 transition-transform">
                            <Icons.Zap size={22} className="text-white fill-white" />
                        </div>
                        <div className="space-y-0.5">
                            <h1 className="text-xl font-extrabold text-slate-900 leading-none tracking-tight">UAE e-Invoicing</h1>
                            <p className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">Institutional Grade</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h2 className="text-5xl font-extrabold text-slate-900 leading-[1.05] tracking-tight">
                            Redefining <br />
                            <span className="text-indigo-600">Digital Trust.</span>
                        </h2>
                        <p className="text-slate-600 font-medium max-w-sm text-sm leading-relaxed">
                            The Next-Generation e-Invoicing ecosystem for UAE businesses. Seamlessly integrated with ZATCA standards.
                        </p>
                    </div>

                    <div className="flex space-x-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
                        ))}
                    </div>
                </motion.div>

                {/* Form Side */}
                <motion.div
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="flex items-center justify-center"
                >
                    <div className="w-full max-w-md bg-white rounded-2xl p-8 shadow-[0_24px_90px_-20px_rgba(0,0,0,0.10)] border border-slate-100/70 relative overflow-hidden">

                        <div className="mb-8">
                            <h3 className="text-2xl font-semibold text-slate-900 tracking-tight leading-none">Gateway Access</h3>
                            <p className="text-slate-500 font-medium text-xs uppercase tracking-wider mt-2">Identity Verification Proceeding</p>
                        </div>

                        <form onSubmit={submit} className="space-y-6">
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Network Identity</label>
                                    <div className="relative group">
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:bg-white focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50 outline-none transition-all text-sm font-medium text-slate-900 placeholder:text-slate-400"
                                            placeholder="user@company.ae"
                                        />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                            <Icons.User size={16} />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between items-center px-1">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Security Token</label>
                                        <span className="text-[10px] font-semibold text-indigo-600 cursor-pointer hover:underline">Lost Access?</span>
                                    </div>
                                    <div className="relative group">
                                        <input
                                            type="password"
                                            required
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:bg-white focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50 outline-none transition-all text-sm font-medium text-slate-900 placeholder:text-slate-400"
                                            placeholder="••••••••"
                                        />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors">
                                            <Icons.Lock size={16} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-slate-900 hover:bg-black text-white py-3.5 rounded-xl transition-colors shadow-lg shadow-slate-200 active:scale-[0.99] disabled:opacity-50 overflow-hidden relative group"
                            >
                                <AnimatePresence mode="wait">
                                    {loading ? (
                                        <motion.div
                                            key="loading"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="flex flex-col items-center justify-center space-y-1"
                                        >
                                            <Icons.Loader2 className="animate-spin" size={18} />
                                            <span className="text-[10px] font-semibold uppercase tracking-wider">Establishing Socket</span>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="static"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="flex items-center justify-center space-x-3"
                                        >
                                            <span className="text-xs font-semibold uppercase tracking-wider transition-all">Authenticate</span>
                                            <Icons.ArrowRight size={16} className="translate-x-1 group-hover:translate-x-2 transition-transform" />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </button>
                        </form>

                        <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-between">
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Protocol v2.4.0</p>
                            <div className="flex space-x-4">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider">Core Secure</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
