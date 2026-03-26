import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import api from '../../api/admin.api';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const CustomerManagement = () => {
    const [customers, setCustomers] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    useEffect(() => {
        loadCustomers();
        loadCompanies();
    }, []);

    const loadCustomers = async () => {
        try {
            const response = await api.getCustomers();
            setCustomers(response);
        } catch (error) {
            toast.error('Failed to load customers');
        }
    };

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
            if (selectedCustomer) {
                await api.updateCustomer(selectedCustomer._id, data);
                toast.success('Customer updated successfully');
            } else {
                await api.createCustomer(data);
                toast.success('Customer created successfully');
            }
            loadCustomers();
            setShowForm(false);
            reset();
            setSelectedCustomer(null);
        } catch (error) {
            toast.error('Failed to save customer');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (customer) => {
        setSelectedCustomer(customer);
        reset({
            ...customer,
            company_id: customer.company_id?._id || customer.company_id
        });
        setShowForm(true);
    };

    const handleDelete = async (customerId) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            try {
                await api.deleteCustomer(customerId);
                toast.success('Customer deleted successfully');
                loadCustomers();
            } catch (error) {
                toast.error('Failed to delete customer');
            }
        }
    };

    return (
        <div className="space-y-8 animate-fade-in relative pb-20">
            {/* Page Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 px-2 mt-4 md:mt-0 relative z-10">
                <div className="space-y-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-emerald-100 shadow-sm self-start leading-none">
                        <Icons.Users size={12} className="animate-bounce" />
                        <span>Customer Management</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Customers</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Verified corporate buyer network for seamless B2B transactions and automated tax reporting compliance.</p>
                </div>

                <button
                    onClick={() => {
                        setSelectedCustomer(null);
                        reset();
                        setShowForm(true);
                    }}
                    className="flex items-center justify-center space-x-3 bg-emerald-600 px-6 py-3 rounded-xl text-xs font-semibold text-white hover:bg-slate-900 transition-colors shadow-lg shadow-emerald-100 active:scale-[0.99] group uppercase tracking-wider whitespace-nowrap"
                >
                    <Icons.UserPlus size={16} className="group-hover:rotate-12 transition-transform" />
                    <span>Add Customer</span>
                </button>
            </div>

            {/* Modal Form Overlay */}
            <AnimatePresence>
                {showForm && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 lg:p-8"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 20, opacity: 0 }}
                            className="bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[95vh]"
                        >
                            <div className="px-6 md:px-8 py-5 md:py-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                                <div className="flex items-center space-x-3 md:space-x-4">
                                    <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-100 rounded-xl md:rounded-2xl flex items-center justify-center text-emerald-600 shrink-0 shadow-inner">
                                        <Icons.User size={18} className="md:w-6 md:h-6" />
                                    </div>
                                    <div className="truncate">
                                        <h2 className="text-lg md:text-xl font-semibold text-slate-900 truncate tracking-tight">
                                            {selectedCustomer ? 'Edit Customer' : 'New Customer'}
                                        </h2>
                                        <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5 whitespace-nowrap leading-none">KYC Integrity Module</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setShowForm(false)}
                                    className="p-2 md:p-3 hover:bg-white rounded-xl md:rounded-2xl transition-colors text-slate-400 hover:text-rose-500 shadow-sm"
                                >
                                    <Icons.X size={18} className="md:w-5 md:h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-10 space-y-6 md:space-y-8 overflow-y-auto no-scrollbar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Legal Entity Name</label>
                                        <div className="relative group">
                                            <Icons.Building size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                            <input
                                                {...register('name', { required: 'Customer name is required' })}
                                                placeholder="e.g. Al-Futtaim Group"
                                                className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-900 transition-all outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">VAT/TRN Number</label>
                                        <div className="relative group">
                                            <Icons.ShieldCheck size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                                            <input
                                                {...register('vat_number', { required: 'VAT number is required' })}
                                                placeholder="15-digit TRN"
                                                className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-900 transition-all outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Affiliated Company</label>
                                        <select
                                            {...register('company_id', { required: 'Company is required' })}
                                            className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 transition-all outline-none appearance-none"
                                        >
                                            <option value="">Select Company</option>
                                            {companies.map((company) => (
                                                <option key={company._id} value={company._id}>
                                                    {company.company_name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Peppol Participant ID</label>
                                        <input
                                            {...register('peppol_id')}
                                            placeholder="e.g. 0088:12345678"
                                            className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 transition-all outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-50 pb-2">Primary Address</p>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <input {...register('address.street')} placeholder="Street" className="w-full bg-slate-50 border-none rounded-2xl px-6 py-3.5 text-sm font-bold" />
                                        <input {...register('address.city')} placeholder="City" className="w-full bg-slate-50 border-none rounded-2xl px-6 py-3.5 text-sm font-bold" />
                                        <input {...register('address.country')} defaultValue="AE" placeholder="Country Code" className="w-full bg-slate-50 border-none rounded-2xl px-6 py-3.5 text-sm font-bold" />
                                    </div>
                                </div>

                                <div className="flex justify-end space-x-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className="px-8 py-4 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="bg-emerald-600 text-white px-10 py-4 rounded-3xl text-sm font-semibold hover:bg-emerald-700 shadow-lg shadow-emerald-100 disabled:opacity-50 active:scale-95 transition-all"
                                    >
                                        {loading ? 'Initializing...' : 'Save Customer'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Data Grid */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/20">
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Customer Identity</th>
                                <th className="hidden sm:table-cell px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Taxation Unit</th>
                                <th className="hidden lg:table-cell px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Parent Company</th>
                                <th className="hidden xl:table-cell px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">Peppol Status</th>
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Operations</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                             {customers.map((customer, idx) => (
                                <motion.tr 
                                    key={customer._id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: idx * 0.03 }}
                                    className="group hover:bg-emerald-50/20 transition-colors cursor-default"
                                >
                                    <td className="px-5 md:px-10 py-4 md:py-5">
                                        <div className="flex items-center space-x-3 md:space-x-5">
                                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-semibold shadow-sm group-hover:scale-105 transition-transform text-sm border-2 border-white shrink-0">
                                                {customer.name.charAt(0)}
                                            </div>
                                            <div className="truncate">
                                                <p className="text-sm font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors truncate leading-none">{customer.name}</p>
                                                <p className="text-[11px] font-medium text-slate-500 mt-1">Verified Buyer Network</p>
                                                <div className="sm:hidden flex items-center space-x-2 mt-4">
                                                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md text-[10px] font-semibold">TRN {customer.vat_number.slice(0, 8)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="hidden sm:table-cell px-5 md:px-8 py-4 md:py-5">
                                        <div className="space-y-2">
                                            <div className="flex items-center space-x-3">
                                                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider w-14 shrink-0">Registry</span>
                                                <p className="text-[11px] font-semibold text-slate-700 tracking-tight">{customer.vat_number}</p>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider w-14 shrink-0">Profile</span>
                                                <p className="text-[11px] font-semibold text-slate-500 opacity-90">Corporate Entity</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="hidden lg:table-cell px-8 py-4 md:py-5">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-200 animate-pulse"></div>
                                            <span className="text-sm font-semibold text-slate-700 truncate max-w-[180px] tracking-tight">
                                                {customer.company_id?.company_name || 'Stand-alone'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="hidden xl:table-cell px-5 md:px-10 py-8 md:py-12 text-center">
                                        {customer.peppol_id ? (
                                            <span className="px-3 py-2 bg-indigo-600 text-white rounded-xl text-[11px] font-semibold shadow-sm uppercase tracking-wider">Authorized</span>
                                        ) : (
                                            <span className="px-3 py-2 bg-slate-100 text-slate-500 rounded-xl text-[11px] font-semibold uppercase tracking-wider border border-slate-200">Pending</span>
                                        )}
                                    </td>
                                    <td className="px-5 md:px-10 py-4 md:py-5 text-right">
                                        <div className="flex justify-end space-x-2 md:space-x-4">
                                            <button onClick={() => handleEdit(customer)} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-white hover:bg-emerald-600 hover:border-emerald-600 transition-colors shadow-sm active:scale-95">
                                                <Icons.Shield size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(customer._id)} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-white hover:bg-rose-500 hover:border-rose-500 transition-colors shadow-sm active:scale-95">
                                                <Icons.Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default CustomerManagement;
