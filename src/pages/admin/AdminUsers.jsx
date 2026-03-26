import React, { useEffect, useState } from "react";
import { fetchAllUsers, updateUserStatus, createUser } from "../../api/admin.api";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";
import { toast } from "react-hot-toast";

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [showAddModal, setShowAddModal] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'SUPPLIER' });

    const loadUsers = () => {
        setLoading(true);
        fetchAllUsers().then(data => {
            setUsers(data);
            setLoading(false);
        });
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleAuthorize = async (e) => {
        e.preventDefault();
        try {
            await createUser(newUser);
            toast.success('User created successfully');
            setShowAddModal(false);
            setNewUser({ name: '', email: '', password: '', role: 'SUPPLIER' });
            loadUsers();
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to create user';
            toast.error(msg);
        }
    };

    const handleStatusToggle = async (userId, newStatus) => {
        try {
            await updateUserStatus(userId, newStatus);
            toast.success(newStatus ? "User verified & activated" : "User de-authorized");
            loadUsers(); // Refresh the list
        } catch (err) {
            toast.error("Status update failed");
        }
    };

    const filteredUsers = users.filter(u => 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[500px] space-y-4">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <p className="text-slate-500 font-semibold text-xs uppercase tracking-wider animate-pulse">Loading user directory...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* Action Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 px-2 mt-4 md:mt-0 relative z-10">
                <div className="space-y-2">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-indigo-100 shadow-sm self-start leading-none">
                        <Icons.ShieldCheck size={12} />
                        <span>Security Protocol V4</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Users</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Manage network entities and cryptographic authorization levels within the secure node.</p>
                </div>
                
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 lg:self-end">
                    <div className="relative group flex-grow sm:flex-grow-0">
                        <Icons.Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={14} />
                        <input 
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white/60 backdrop-blur-xl border border-white/60 pl-10 pr-4 py-2.5 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-4 focus:ring-indigo-50/60 transition-all w-full sm:w-72 shadow-lg shadow-slate-200/40 placeholder:text-slate-400"
                        />
                    </div>
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center justify-center space-x-3 bg-slate-900 px-5 py-2.5 rounded-xl text-xs font-semibold text-white uppercase tracking-wider hover:bg-indigo-600 transition-colors shadow-lg shadow-slate-200 active:scale-[0.99] group"
                    >
                        <Icons.UserPlus size={16} className="group-hover:scale-110 transition-transform" />
                        <span>Add User</span>
                    </button>
                </div>
            </div>

            {/* Main Ledger Card */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/20">
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">User</th>
                                <th className="hidden lg:table-cell px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                                <th className="hidden sm:table-cell px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                                <th className="px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-50">
                            <AnimatePresence mode="popLayout">
                                {filteredUsers.map((u, idx) => (
                                    <motion.tr 
                                        key={u.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 10 }}
                                        transition={{ delay: idx * 0.03 }}
                                        className="group hover:bg-indigo-50/20 transition-colors duration-200 cursor-default"
                                    >
                                        <td className="px-5 md:px-10 py-4 md:py-5">
                                            <div className="flex items-center space-x-3 md:space-x-4">
                                                <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-semibold shadow-sm border border-slate-800 group-hover:scale-105 transition-transform uppercase shrink-0 text-sm">
                                                    {u.name.charAt(0)}
                                                </div>
                                                <div className="truncate">
                                                    <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors truncate leading-none">{u.name}</p>
                                                    <p className="text-[11px] font-medium text-slate-500 mt-1 truncate leading-none">Hash: {u.id.slice(0, 8)}...</p>
                                                    <div className="lg:hidden mt-3 flex items-center space-x-2">
                                                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-[10px] font-semibold uppercase tracking-wider border border-indigo-100">{u.role}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="hidden lg:table-cell px-10 py-6 md:py-10">
                                            <span className={`px-4 py-2 rounded-xl text-[11px] font-semibold tracking-wider uppercase border transition-colors ${
                                                u.role === 'ADMIN' ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-200' : 
                                                u.role === 'SUPPLIER' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                                                u.role === 'ASP' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                'bg-slate-100 text-slate-600 border-slate-200'
                                            }`}>
                                                {u.role === 'ADMIN' ? 'SYSTEM CORE' : u.role}
                                            </span>
                                        </td>
                                        <td className="hidden sm:table-cell px-5 md:px-10 py-6 md:py-10">
                                            <div className="flex items-center space-x-3">
                                                <div className="p-2 bg-slate-50 rounded-lg text-slate-300">
                                                    <Icons.Mail size={14} />
                                                </div>
                                                <span className="text-sm font-medium text-slate-700 lowercase tracking-tight">{u.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 md:px-10 py-6 md:py-10">
                                            <div className="flex justify-center">
                                                <div className={`flex items-center space-x-2 px-3 py-2 rounded-xl border transition-colors ${
                                                    u.status === 'Active' ? 'bg-emerald-50/50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'
                                                }`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full ${u.status === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                                                    <span className="text-[10px] font-semibold tracking-wider uppercase">{u.status === 'Active' ? 'AUTHORIZED' : 'REVOKED'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 md:px-12 py-6 md:py-10 text-right">
                                            <div className="flex justify-end space-x-2 md:space-x-4">
                                                <button 
                                                    onClick={() => handleStatusToggle(u.id, true)}
                                                    className={`w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl transition-colors shadow-sm ${u.status === 'Active' ? 'text-emerald-600 border-emerald-100 scale-95 opacity-50' : 'text-slate-400 hover:text-white hover:bg-emerald-500 hover:border-emerald-500 active:scale-95 opacity-100 cursor-pointer'}`}
                                                    disabled={u.status === 'Active'}
                                                >
                                                    <Icons.ShieldCheck size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleStatusToggle(u.id, false)}
                                                    className={`w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl transition-colors shadow-sm ${u.status === 'Inactive' ? 'text-rose-600 border-rose-100 scale-95 opacity-50' : 'text-slate-400 hover:text-white hover:bg-rose-500 hover:border-rose-500 active:scale-95 opacity-100 cursor-pointer'}`}
                                                    disabled={u.status === 'Inactive'}
                                                >
                                                    <Icons.ShieldOff size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* Authorization Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowAddModal(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 overflow-hidden"
                        >
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-slate-900 tracking-tight">User Authorization</h3>
                                    <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                                        <Icons.X size={18} className="text-slate-400" />
                                    </button>
                                </div>
                                <p className="text-slate-500 text-xs md:text-sm font-medium">Provision new cryptographic credentials for a network entity.</p>
                                
                                <form onSubmit={handleAuthorize} className="space-y-4 md:space-y-6">
                                    <div className="space-y-3 md:space-y-4">
                                        <div className="space-y-1.5 md:space-y-2">
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Entity Name</label>
                                            <input 
                                                required
                                                type="text" 
                                                placeholder="e.g. Dubai Steel Corp"
                                                className="w-full bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all"
                                                value={newUser.name}
                                                onChange={e => setNewUser({...newUser, name: e.target.value})}
                                            />
                                        </div>
                                        <div className="space-y-1.5 md:space-y-2">
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">User Email</label>
                                            <input 
                                                required
                                                type="email" 
                                                placeholder="user@company.ae"
                                                className="w-full bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all"
                                                value={newUser.email}
                                                onChange={e => setNewUser({...newUser, email: e.target.value})}
                                            />
                                        </div>
                                        <div className="space-y-1.5 md:space-y-2">
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Password</label>
                                            <input 
                                                required
                                                type="password" 
                                                placeholder="Min 6 characters"
                                                minLength={6}
                                                className="w-full bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all"
                                                value={newUser.password}
                                                onChange={e => setNewUser({...newUser, password: e.target.value})}
                                            />
                                        </div>
                                        <div className="space-y-1.5 md:space-y-2">
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Clearance Level</label>
                                            <select 
                                                required
                                                className="w-full bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-indigo-50 transition-all"
                                                value={newUser.role}
                                                onChange={e => setNewUser({...newUser, role: e.target.value})}
                                            >
                                                <option value="SUPPLIER">SUPPLIER USER</option>
                                                <option value="BUYER">BUYER USER</option>
                                                <option value="ASP">ASP GATEWAY</option>
                                                <option value="ADMIN">SYSTEM ADMIN</option>
                                            </select>
                                        </div>
                                    </div>
                                    <button className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold text-xs uppercase tracking-wider shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-colors active:scale-[0.99]">
                                        Authorize & Deploy
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
