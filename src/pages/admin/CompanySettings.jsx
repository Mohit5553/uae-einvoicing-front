import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import api from '../../api/admin.api';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const CompanySettings = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    useEffect(() => {
        loadCompanies();
    }, []);

    const loadCompanies = async () => {
        try {
            const response = await api.getCompanies();
            setCompanies(response);
        } catch (error) {
            toast.error('Failed to load companies');
        }
    };

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            if (selectedCompany) {
                await api.updateCompany(selectedCompany._id, data);
                toast.success('Company updated successfully');
            } else {
                await api.createCompany(data);
                toast.success('Company created successfully');
            }
            loadCompanies();
            setShowForm(false);
            reset();
            setSelectedCompany(null);
        } catch (error) {
            toast.error('Failed to save company');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (company) => {
        setSelectedCompany(company);
        reset(company);
        setShowForm(true);
    };

    const handleDelete = async (companyId) => {
        if (window.confirm('Are you sure you want to delete this company?')) {
            try {
                await api.deleteCompany(companyId);
                toast.success('Company deleted successfully');
                loadCompanies();
            } catch (error) {
                toast.error('Failed to delete company');
            }
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-20 px-2 lg:px-4">
            {/* Header / Intro */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 px-2 mt-4 md:mt-0 relative z-10">
                <div className="space-y-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-blue-100 shadow-sm self-start leading-none">
                        <Icons.Compass size={12} className="animate-spin-slow" />
                        <span>Company Settings</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Companies</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Global corporate registry for managing network-wide enterprise identities and regulatory compliance data.</p>
                </div>

                <button
                    onClick={() => {
                        setSelectedCompany(null);
                        reset();
                        setShowForm(true);
                    }}
                    className="flex items-center justify-center space-x-3 bg-blue-600 px-6 py-3 rounded-xl text-xs font-semibold text-white hover:bg-slate-900 transition-colors shadow-lg shadow-blue-200 active:scale-[0.99] group uppercase tracking-wider whitespace-nowrap"
                >
                    <Icons.ShieldPlus size={16} className="group-hover:rotate-12 transition-transform" />
                    <span>Add Company</span>
                </button>
            </div>

            {/* Modal Overlay */}
            <AnimatePresence>
                {showForm && (
                   <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-xl flex items-center justify-center p-4 lg:p-8"
                    >
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white w-full max-w-5xl rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[95vh]"
                        >
                            <div className="px-6 md:px-10 py-5 md:py-8 border-b border-slate-50 flex justify-between items-center bg-blue-600/5">
                                <div className="flex items-center space-x-3 md:space-x-4">
                                    <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 rounded-xl md:rounded-2xl flex items-center justify-center text-blue-600 shadow-inner shrink-0">
                                        <Icons.ShieldPlus size={18} className="md:w-6 md:h-6" />
                                    </div>
                                    <div className="truncate">
                                        <h2 className="text-lg md:text-xl font-semibold text-slate-900 truncate tracking-tight">
                                            {selectedCompany ? 'Edit Company' : 'New Company'}
                                        </h2>
                                        <p className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider mt-0.5 whitespace-nowrap">Regulatory Setup</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowForm(false)} className="p-2 md:p-4 hover:bg-white rounded-xl md:rounded-2xl transition-all text-slate-300 hover:text-rose-500">
                                    <Icons.X size={20} className="md:w-7 md:h-7" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-12 space-y-8 md:space-y-12 overflow-y-auto no-scrollbar">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                    {/* Core Data */}
                                        <div className="space-y-4 md:space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Registered Legal Name</label>
                                            <input
                                                {...register('company_name', { required: 'Company name is required' })}
                                                placeholder="Legal Trade Name"
                                                className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl md:rounded-3xl px-4 md:px-6 py-3.5 md:py-4.5 text-sm font-bold text-slate-900 transition-all outline-none"
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">VAT/TRN</label>
                                                <input
                                                    {...register('vat_number', { required: 'Required' })}
                                                    className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-4 text-sm font-medium"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Trade License</label>
                                                <input
                                                    {...register('trade_license', { required: 'Required' })}
                                                    className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-4 text-sm font-medium"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Network Identity (Peppol)</label>
                                            <input
                                                {...register('peppol_id')}
                                                placeholder="Optional Identity"
                                                className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-4 text-sm font-bold"
                                            />
                                        </div>
                                    </div>

                                    {/* Addressing / Contact */}
                                    <div className="space-y-6 md:space-y-8">
                                        <div className="space-y-4">
                                            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider border-l-4 border-blue-500 pl-4">Physical Location</p>
                                            <input {...register('address.street')} placeholder="Street" className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-3.5 text-sm font-bold" />
                                            <div className="grid grid-cols-2 gap-4">
                                                <input {...register('address.city')} placeholder="City" className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-3.5 text-sm font-bold" />
                                                <input {...register('address.country')} defaultValue="AE" placeholder="Country" className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-3.5 text-sm font-bold" />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider border-l-4 border-blue-500 pl-4">Digital Contacts</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                <input {...register('contact.phone')} placeholder="Contact Phone" className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-3.5 text-sm font-bold" />
                                                <input {...register('contact.email')} type="email" placeholder="Official Email" className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-3.5 text-sm font-bold" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row justify-end items-center gap-6 pt-8 border-t border-slate-50">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className="text-slate-500 font-semibold text-[11px] md:text-sm uppercase tracking-wider hover:text-slate-900 transition-colors order-2 sm:order-1"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full sm:w-auto bg-blue-600 text-white px-8 md:px-12 py-4 md:py-5 rounded-xl md:rounded-2xl text-[11px] md:text-sm font-semibold hover:bg-blue-700 shadow-lg shadow-blue-100 disabled:opacity-50 active:scale-95 transition-all order-1 sm:order-2 uppercase tracking-wider"
                                    >
                                        {loading ? 'Transmitting...' : 'Save Company'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* List View */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-0">
                        <thead>
                            <tr className="bg-slate-50/20">
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Enterprise Group</th>
                                <th className="hidden sm:table-cell px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Regulatory Identity</th>
                                <th className="hidden lg:table-cell px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Terminal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {companies.map((company) => (
                                <tr key={company._id} className="group hover:bg-blue-50/20 transition-colors">
                                    <td className="px-5 md:px-10 py-4 md:py-5">
                                        <div className="flex items-center space-x-3 md:space-x-5">
                                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-semibold shadow-sm group-hover:scale-105 transition-transform text-sm border-2 border-white shrink-0">
                                                {company.company_name.charAt(0)}
                                            </div>
                                            <div className="truncate">
                                                <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors truncate leading-none">{company.company_name}</p>
                                                <p className="text-[11px] font-medium text-slate-500 mt-1">Official Node @ UAE-CERT</p>
                                                <div className="sm:hidden flex items-center space-x-2 mt-4">
                                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md text-[10px] font-semibold">TRN {company.vat_number.slice(0, 8)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="hidden sm:table-cell px-5 md:px-8 py-4 md:py-5">
                                        <div className="space-y-2">
                                            <div className="flex items-center space-x-3">
                                                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider w-14 shrink-0">Registry</span>
                                                <p className="text-[11px] font-semibold text-slate-700 tracking-tight">{company.vat_number}</p>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider w-14 shrink-0">License</span>
                                                <p className="text-[11px] font-semibold text-slate-500 opacity-90">{company.trade_license}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="hidden lg:table-cell px-8 py-4 md:py-5">
                                        <span className="inline-flex items-center space-x-2 px-3 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-[11px] font-semibold border border-emerald-100 uppercase tracking-wider">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                            <span>Fully Compliant</span>
                                        </span>
                                    </td>
                                    <td className="px-5 md:px-10 py-4 md:py-5 text-right">
                                        <div className="flex justify-end space-x-2 md:space-x-4">
                                            <button onClick={() => handleEdit(company)} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-white hover:bg-blue-600 hover:border-blue-600 transition-colors shadow-sm active:scale-95">
                                                <Icons.Shield size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(company._id)} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-white hover:bg-rose-500 hover:border-rose-500 transition-colors shadow-sm active:scale-95">
                                                <Icons.Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default CompanySettings;
