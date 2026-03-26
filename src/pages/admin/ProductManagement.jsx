import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import api from '../../api/admin.api';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    useEffect(() => {
        loadProducts();
        loadCompanies();
    }, []);

    const loadProducts = async () => {
        try {
            const response = await api.getProducts();
            setProducts(response);
        } catch (error) {
            toast.error('Failed to load products');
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
            if (selectedProduct) {
                await api.updateProduct(selectedProduct._id, data);
                toast.success('Product updated successfully');
            } else {
                await api.createProduct(data);
                toast.success('Product created successfully');
            }
            loadProducts();
            setShowForm(false);
            reset();
            setSelectedProduct(null);
        } catch (error) {
            toast.error('Failed to save product');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (product) => {
        setSelectedProduct(product);
        reset({
            ...product,
            company_id: product.company_id?._id || product.company_id
        });
        setShowForm(true);
    };

    const handleDelete = async (productId) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await api.deleteProduct(productId);
                toast.success('Product deleted successfully');
                loadProducts();
            } catch (error) {
                toast.error('Failed to delete product');
            }
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* Header Area */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 px-2 mt-4 md:mt-0 relative z-10">
                <div className="space-y-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-amber-100 shadow-sm self-start leading-none">
                        <Icons.Box size={12} className="animate-pulse" />
                        <span>Product Management</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Products</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Precision SKU management & tax configuration protocol for cross-border network distribution.</p>
                </div>

                <button
                    onClick={() => {
                        setSelectedProduct(null);
                        reset();
                        setShowForm(true);
                    }}
                    className="flex items-center justify-center space-x-3 bg-amber-500 px-6 py-3 rounded-xl text-xs font-semibold text-white hover:bg-slate-900 transition-colors shadow-lg shadow-amber-100 active:scale-[0.99] group uppercase tracking-wider whitespace-nowrap"
                >
                    <Icons.PackagePlus size={16} className="group-hover:translate-x-1 transition-transform" />
                    <span>Add Product</span>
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
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[95vh]"
                        >
                            <div className="px-6 md:px-8 py-5 md:py-8 border-b border-slate-50 flex justify-between items-center bg-amber-50/20">
                                <div className="flex items-center space-x-3 md:space-x-4">
                                    <div className="w-10 h-10 md:w-12 md:h-12 bg-amber-100 rounded-xl md:rounded-2xl flex items-center justify-center text-amber-600 shrink-0 shadow-inner">
                                        <Icons.Box size={18} className="md:w-6 md:h-6" />
                                    </div>
                                    <div className="truncate">
                                        <h2 className="text-lg md:text-xl font-semibold text-slate-900 truncate tracking-tight">
                                            {selectedProduct ? 'Edit Product' : 'New Product'}
                                        </h2>
                                        <p className="text-[10px] text-amber-700 font-semibold uppercase tracking-wider mt-0.5 whitespace-nowrap leading-none">Inventory Protocol</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowForm(false)} className="p-2 md:p-3 text-slate-400 hover:text-rose-500 transition-colors shadow-sm">
                                    <Icons.X size={20} className="md:w-7 md:h-7" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-10 space-y-8 md:space-y-10 overflow-y-auto no-scrollbar">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="space-y-2 lg:col-span-2">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Universal Product Name</label>
                                        <input
                                            {...register('product_name', { required: 'Product name is required' })}
                                            placeholder="e.g. Enterprise Cloud Compute Engine"
                                            className="w-full bg-slate-50 border-2 border-transparent focus:border-amber-500 focus:bg-white rounded-2xl px-6 md:px-8 py-4 md:py-5 text-sm font-bold text-slate-900 transition-all outline-none"
                                        />
                                    </div>

                                    <div className="space-y-4">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Commercial Parameters</label>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="relative">
                                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs ring-r pr-2 uppercase">AED</div>
                                                <input
                                                    {...register('price', { required: 'Required', min: 0 })}
                                                    type="number"
                                                    step="0.01"
                                                    placeholder="Unit Price"
                                                    className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl pl-16 pr-4 py-3.5 md:py-4 text-sm font-medium"
                                                />
                                            </div>
                                            <div className="relative">
                                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs ring-r pr-2 uppercase">VAT</div>
                                                <input
                                                    {...register('vat_rate', { required: 'Required', min: 0, max: 100 })}
                                                    type="number"
                                                    step="0.01"
                                                    placeholder="Rate %"
                                                    className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl pl-16 pr-4 py-3.5 md:py-4 text-sm font-medium"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Fulfillment Metrics</label>
                                        <select
                                            {...register('unit')}
                                            className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3.5 md:py-4 text-sm font-bold text-slate-900"
                                        >
                                            <option value="pcs">Pieces (pcs)</option>
                                            <option value="kg">Kilograms (kg)</option>
                                            <option value="ltr">Liters (ltr)</option>
                                            <option value="hrs">Hours (hrs)</option>
                                            <option value="mtr">Meters (mtr)</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2 lg:col-span-2">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Entity Ownership</label>
                                        <select
                                            {...register('company_id', { required: 'Company is required' })}
                                            className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl px-4 md:px-6 py-3.5 md:py-4 text-sm font-bold text-slate-900"
                                        >
                                            <option value="">Select Affiliated Company</option>
                                            {companies.map((company) => (
                                                <option key={company._id} value={company._id}>
                                                    {company.company_name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2 lg:col-span-2">
                                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Technical Description</label>
                                        <textarea
                                            {...register('description')}
                                            rows={2}
                                            className="w-full bg-slate-50 border-none rounded-2xl px-6 md:px-8 py-4 md:py-5 text-sm font-medium text-slate-600 leading-relaxed"
                                            placeholder="Detailed specifications..."
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row justify-end items-center gap-6 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className="text-slate-500 font-semibold text-[11px] md:text-sm uppercase tracking-wider hover:text-slate-900 transition-colors order-2 sm:order-1"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full sm:w-auto bg-amber-500 text-white px-8 md:px-10 py-4 md:py-4.5 rounded-xl md:rounded-3xl text-[11px] md:text-sm font-semibold hover:bg-amber-600 shadow-lg shadow-amber-100 disabled:opacity-50 active:scale-95 transition-all order-1 sm:order-2 uppercase tracking-wider"
                                    >
                                        {loading ? 'Processing...' : 'Save Product'}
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
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">SKU Profile</th>
                                <th className="px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right sm:text-left">Commercial Value</th>
                                <th className="hidden sm:table-cell px-5 md:px-8 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center">VAT Rate</th>
                                <th className="px-5 md:px-10 py-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-right">Control</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {products.map((product, idx) => (
                                <motion.tr 
                                    key={product._id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: idx * 0.03 }}
                                    className="group hover:bg-amber-50/20 transition-colors cursor-default"
                                >
                                    <td className="px-5 md:px-10 py-4 md:py-5">
                                        <div className="flex items-center space-x-3 md:space-x-5">
                                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-semibold shadow-sm group-hover:scale-105 transition-transform text-sm border-2 border-white shrink-0">
                                                {product.product_name.charAt(0)}
                                            </div>
                                            <div className="truncate">
                                                <p className="text-sm font-semibold text-slate-900 group-hover:text-amber-700 transition-colors truncate leading-none">{product.product_name}</p>
                                                <p className="text-[11px] font-medium text-slate-500 mt-1">{product.unit?.toUpperCase() || 'UNIT'} BASED ASSET</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 md:px-8 py-4 md:py-5 text-right sm:text-left">
                                        <div className="flex items-baseline justify-end sm:justify-start space-x-1">
                                            <span className="text-[10px] font-semibold text-slate-400 uppercase">AED</span>
                                            <span className="text-sm md:text-xl font-semibold text-slate-900 tabular-nums leading-none tracking-tight">{product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                        </div>
                                        <span className="sm:hidden text-[10px] font-semibold text-amber-700 uppercase tracking-wider mt-2 block leading-none">VAT {product.vat_rate}%</span>
                                    </td>
                                    <td className="hidden sm:table-cell px-5 md:px-10 py-6 md:py-12 text-center">
                                        <span className="px-3 py-2 bg-amber-50 text-amber-700 rounded-xl text-[11px] font-semibold border border-amber-100 tracking-wider uppercase">
                                            {product.vat_rate}% Rate
                                        </span>
                                    </td>
                                    <td className="px-5 md:px-10 py-4 md:py-5 text-right">
                                        <div className="flex justify-end space-x-2 md:space-x-4">
                                            <button onClick={() => handleEdit(product)} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-white hover:bg-amber-500 hover:border-amber-500 transition-colors shadow-sm active:scale-95">
                                                <Icons.SlidersHorizontal size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(product._id)} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-white hover:bg-rose-500 hover:border-rose-500 transition-colors shadow-sm active:scale-95">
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

export default ProductManagement;
