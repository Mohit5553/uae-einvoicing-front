import React, { useState, useEffect } from "react";
import { submitInvoice } from "../../api/invoice.api";
import { 
    getCompanies, createCompany, 
    getCustomers, createCustomer, 
    getProducts, createProduct 
} from "../../api/admin.api";
import { motion, AnimatePresence } from "framer-motion";
import * as Icons from "lucide-react";
import toast from "react-hot-toast";

// Reusable Searchable Dropdown
function SearchableDropdown({ options, labelKey, value, onSelect, onCreateNew, placeholder, icon: Icon = Icons.Search, label }) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredOptions = options.filter(opt =>
        String(opt[labelKey]).toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="relative">
            {label && <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 mb-2 block">{label}</label>}
            
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-slate-50 rounded-xl py-2.5 px-3.5 text-sm font-medium text-slate-900 cursor-pointer flex justify-between items-center hover:bg-slate-100 transition-colors border border-slate-100 shadow-inner group"
            >
                <div className="flex items-center space-x-3 truncate">
                    <Icon size={14} className="text-slate-400 shrink-0" />
                    <span className={value ? "text-slate-900" : "text-slate-400 truncate opacity-70"}>
                        {value ? value[labelKey] : placeholder}
                    </span>
                </div>
                <Icons.ChevronDown size={14} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''} shrink-0`} />
            </div>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-xl shadow-slate-200/70 overflow-hidden max-h-60 flex flex-col border border-slate-100">
                        <div className="p-2 border-b border-slate-50 relative">
                            <Icons.Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                autoFocus
                                type="text"
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-slate-50 border-none rounded-lg py-2 pl-9 pr-3 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-teal-500/10 outline-none"
                            />
                        </div>
                        
                        <div className="overflow-y-auto flex-1 p-2 space-y-1 no-scrollbar">
                            {filteredOptions.length > 0 ? (
                                filteredOptions.map((opt, i) => (
                                    <div
                                        key={i}
                                        onClick={() => { onSelect(opt); setIsOpen(false); setSearchTerm(''); }}
                                        className="px-3 py-2.5 rounded-lg md:rounded-xl hover:bg-slate-50 cursor-pointer text-xs md:text-sm font-medium text-slate-700 transition-colors truncate"
                                    >
                                        {opt[labelKey]}
                                    </div>
                                ))
                            ) : (
                                <div className="px-3 py-6 text-center text-[10px] md:text-xs text-slate-400 font-medium">No results found</div>
                            )}
                        </div>
                        
                        <div 
                            onClick={() => { setIsOpen(false); onCreateNew(searchTerm); setSearchTerm(''); }}
                            className="p-2.5 border-t border-slate-50 bg-teal-50/50 hover:bg-teal-50 cursor-pointer flex items-center justify-center space-x-2 text-teal-700 transition-colors"
                        >
                            <Icons.Plus size={14} />
                            <span className="text-[11px] font-semibold uppercase tracking-wide">Add New</span>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default function CreateInvoice() {
    const [invoice, setInvoice] = useState({
        invoice_number: `INV-${Date.now().toString().slice(-6)}`,
        invoice_date: new Date().toISOString().split('T')[0],
        currency: "AED",
        supplier_company_name: "",
        supplier_vat_number: "",
        supplier_address: "",
        supplier_peppol_id: "",
        buyer_company_name: "",
        buyer_vat_number: "",
        buyer_address: "",
        buyer_peppol_id: "",
        company_id: "",
        items: [{ product_name: "", description: "", qty: 1, price: 0, vat: 5 }]
    });

    const [totals, setTotals] = useState({ subtotal: 0, vat: 0, total: 0 });
    const [submitting, setSubmitting] = useState(false);

    // Data lists for searchable dropdowns
    const [companies, setCompanies] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);

    // Modal state for adding new items inline
    const [modal, setModal] = useState({ type: null, data: {} }); 

    useEffect(() => {
        loadDataLists();
    }, []);

    const loadDataLists = async () => {
        try {
            const [comp, cust, prod] = await Promise.all([
                getCompanies().catch(() => []),
                getCustomers().catch(() => []),
                getProducts().catch(() => [])
            ]);
            setCompanies(Array.isArray(comp) ? comp : []);
            setCustomers(Array.isArray(cust) ? cust : []);
            setProducts(Array.isArray(prod) ? prod : []);
        } catch (error) {
            console.error("Failed to load options");
        }
    };

    useEffect(() => {
        const subtotal = invoice.items.reduce((sum, item) => sum + (item.qty * item.price), 0);
        const vat = invoice.items.reduce((sum, item) => sum + (item.qty * item.price * (item.vat / 100)), 0);
        setTotals({ subtotal, vat, total: subtotal + vat });
    }, [invoice.items]);

    const handleChange = (e) => setInvoice({ ...invoice, [e.target.name]: e.target.value });

    const handleItemChange = (i, e) => {
        const items = [...invoice.items];
        let value = e.target.value;
        if (e.target.name === 'qty' || e.target.name === 'price' || e.target.name === 'vat') value = parseFloat(value) || 0;
        items[i] = { ...items[i], [e.target.name]: value };
        setInvoice({ ...invoice, items });
    };

    const addItem = () => setInvoice({ ...invoice, items: [...invoice.items, { product_name: "", description: "", qty: 1, price: 0, vat: 5 }] });
    const removeItem = (i) => {
        if (invoice.items.length === 1) return;
        setInvoice({ ...invoice, items: invoice.items.filter((_, idx) => idx !== i) });
    };

    // Auto-fill logic
    const handleSupplierSelect = (comp) => {
        const c = comp.company || comp;
        setInvoice(prev => ({
            ...prev,
            company_id: c._id || c.id || "",
            supplier_company_name: c.company_name,
            supplier_vat_number: c.vat_number,
            supplier_address: [c.address?.street, c.address?.city].filter(Boolean).join(', '),
            supplier_peppol_id: c.peppol_id || ""
        }));
    };

    const handleBuyerSelect = (cust) => {
        const c = cust.customer || cust;
        setInvoice(prev => ({
            ...prev,
            buyer_company_name: c.name,
            buyer_vat_number: c.vat_number,
            buyer_address: [c.address?.street, c.address?.city].filter(Boolean).join(', '),
            buyer_peppol_id: c.peppol_id || ""
        }));
    };

    const handleProductSelect = (prod, index) => {
        const newItems = [...invoice.items];
        newItems[index] = {
            ...newItems[index],
            product_name: prod.product_name,
            description: prod.description || "",
            price: prod.price || 0,
            vat: prod.vat_rate !== undefined ? prod.vat_rate : 5
        };
        setInvoice({ ...invoice, items: newItems });
    };

    // Modal submit logic
    const handleModalSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            let company_id = null;
            if (token) { try { company_id = JSON.parse(atob(token.split('.')[1])).company_id; } catch(e){} }

            if (modal.type === 'company') {
                const res = await createCompany({ ...modal.data, is_active: true, company_id });
                await loadDataLists();
                handleSupplierSelect(res.company || res);
                toast.success("Supplier created & selected!");
            } else if (modal.type === 'customer') {
                const res = await createCustomer({ ...modal.data, is_active: true, company_id });
                await loadDataLists();
                handleBuyerSelect(res.customer || res);
                toast.success("Buyer created & selected!");
            } else if (modal.type === 'product') {
                const res = await createProduct({ ...modal.data, is_active: true, unit: 'pcs', company_id });
                await loadDataLists();
                handleProductSelect(res.product || res, modal.index);
                toast.success("Product created & selected!");
            }
            setModal({ type: null, data: {} });
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to create ${modal.type}`);
        }
    };

    const submit = async (status = "CREATED") => {
        if (!invoice.supplier_company_name || !invoice.supplier_vat_number || !invoice.supplier_address) return toast.error("Please fill all supplier details (Name, VAT, Address)");
        if (!invoice.buyer_company_name || !invoice.buyer_vat_number || !invoice.buyer_address) return toast.error("Please fill all buyer details (Name, VAT, Address)");
        if (!invoice.items.some(i => i.product_name && i.qty > 0 && i.price > 0)) return toast.error("Please add valid line items");

        setSubmitting(true);
        try {
            const token = localStorage.getItem("token");
            let company_id = null;
            if (token) { try { company_id = JSON.parse(atob(token.split('.')[1])).company_id; } catch(e){} }

            const payload = {
                invoice_number: invoice.invoice_number,
                invoice_date: invoice.invoice_date,
                currency: invoice.currency,
                company_id: invoice.company_id || company_id,
                supplier_details: {
                    company_name: invoice.supplier_company_name,
                    vat_number: invoice.supplier_vat_number,
                    address: invoice.supplier_address,
                    peppol_id: invoice.supplier_peppol_id
                },
                buyer_details: {
                    company_name: invoice.buyer_company_name,
                    vat_number: invoice.buyer_vat_number,
                    address: invoice.buyer_address,
                    peppol_id: invoice.buyer_peppol_id
                },
                items: invoice.items.map(item => ({
                    product_name: item.product_name,
                    description: item.description,
                    qty: item.qty,
                    price: item.price,
                    vat: item.vat
                }))
            };

            await submitInvoice(payload);
            toast.success("e-Invoice created successfully!", { style: { borderRadius: '20px', background: '#0f172a', color: '#fff' } });
            
            // Re-init form
            setInvoice(prev => ({
                ...prev,
                invoice_number: `INV-${Date.now().toString().slice(-6)}`,
                buyer_company_name: "", buyer_vat_number: "", buyer_address: "", buyer_peppol_id: "",
                items: [{ product_name: "", description: "", qty: 1, price: 0, vat: 5 }]
            }));
        } catch (err) {
            toast.error(err.response?.data?.message || "Invoice creation failed");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto pb-20 animate-fade-in relative z-0 text-sm">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-10 mb-8 md:mb-16 px-2 mt-4 md:mt-0 relative z-10">
                <div className="space-y-3">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-teal-100 shadow-sm self-start leading-none">
                        <Icons.FilePlus size={12} />
                        <span>Transmission Manifest</span>
                    </div>
                    <h1 className="text-2xl md:text-4xl font-semibold text-slate-900 tracking-tight leading-none">Create Invoice</h1>
                    <p className="text-slate-600 font-medium max-w-xl text-xs md:text-sm leading-relaxed">Generate compliance-ready B2B e-invoices for the UAE market.</p>
                </div>
            </div>

            <div className="fixed top-24 right-6 z-40 flex items-center gap-3 bg-white/80 backdrop-blur border border-slate-200/80 p-2 rounded-2xl shadow-lg max-md:top-auto max-md:bottom-4 max-md:left-4 max-md:right-4">
                <button onClick={() => submit("DRAFT")} disabled={submitting} className="flex-1 flex items-center justify-center space-x-2 bg-white border border-slate-200 px-5 md:px-6 py-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-colors shadow-sm active:scale-[0.99]">
                    <Icons.Save size={14} /> <span>Draft</span>
                </button>
                <button onClick={() => submit("CREATED")} disabled={submitting} className="flex-[2] flex items-center justify-center space-x-3 bg-teal-600 px-8 md:px-10 py-3 rounded-xl text-xs font-semibold text-white hover:bg-teal-700 uppercase cursor-pointer disabled:opacity-50 shadow-lg shadow-teal-500/20 transition-colors active:scale-[0.99]">
                    {submitting ? <Icons.Loader2 size={16} className="animate-spin" /> : <Icons.Send size={16} />} <span>Broadcast</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                {/* Form Section */}
                <div className="lg:col-span-2 space-y-8 z-10 relative">

                    {/* Meta */}
                    <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 shadow-lg shadow-slate-200/50 group">
                        <h3 className="text-[11px] font-semibold text-slate-900 uppercase tracking-wider mb-5 flex items-center space-x-2">
                            <Icons.FileText size={16} className="text-teal-600" /> <span>Invoice Identification</span>
                        </h3>
                        <div className="grid grid-cols-2 gap-4 md:gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Manifest ID</label>
                                <input name="invoice_number" value={invoice.invoice_number} onChange={handleChange} className="w-full bg-slate-50 rounded-xl py-3 px-4 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:ring-4 focus:ring-teal-500/10 transition-colors shadow-inner border border-slate-100" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Time Point</label>
                                <input type="date" name="invoice_date" value={invoice.invoice_date} onChange={handleChange} className="w-full bg-slate-50 rounded-xl py-3 px-4 text-sm font-medium text-slate-900 outline-none focus:bg-white focus:ring-4 focus:ring-teal-500/10 transition-colors shadow-inner border border-slate-100 font-mono" />
                            </div>
                        </div>
                    </div>

                    {/* Supplier */}
                    <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 shadow-lg shadow-slate-200/50 relative z-30 group">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 md:mb-12">
                            <h3 className="text-[11px] font-semibold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                                <Icons.Building2 size={16} className="text-teal-600" /> <span>Supplier Origin</span>
                            </h3>
                            <div className="w-full sm:w-72 text-left">
                                <SearchableDropdown 
                                    options={companies} 
                                    labelKey="company_name" 
                                    placeholder="Search Saved Hub..." 
                                    onSelect={handleSupplierSelect}
                                    onCreateNew={(search) => setModal({ type: 'company', data: { company_name: search } })}
                                />
                            </div>
                        </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-10">
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Legal Entity Key *</label>
                                <input name="supplier_company_name" value={invoice.supplier_company_name} onChange={handleChange} className="w-full bg-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/10 border border-slate-50 shadow-inner" placeholder="e.g. Dubai Steel Corp" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Tax Registry Code *</label>
                                <input name="supplier_vat_number" value={invoice.supplier_vat_number} onChange={handleChange} className="w-full bg-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/10 border border-slate-50 shadow-inner" placeholder="100234567890003" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Global Hub Address *</label>
                                <input name="supplier_address" value={invoice.supplier_address} onChange={handleChange} className="w-full bg-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/10 border border-slate-50 shadow-inner" placeholder="Business Bay, Dubai" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Digital Network ID</label>
                                <input name="supplier_peppol_id" value={invoice.supplier_peppol_id} onChange={handleChange} className="w-full bg-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/10 border border-slate-50 shadow-inner" placeholder="0088:123..." />
                            </div>
                        </div>
                    </div>

                    {/* Buyer */}
                    <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 shadow-lg shadow-slate-200/50 relative z-20 group">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 md:mb-12">
                            <h3 className="text-[11px] font-semibold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                                <Icons.UserCheck size={16} className="text-teal-600" /> <span>Buyer Destination</span>
                            </h3>
                            <div className="w-full sm:w-72 text-left">
                                <SearchableDropdown 
                                    options={customers} 
                                    labelKey="name" 
                                    placeholder="Search Target Asset..." 
                                    onSelect={handleBuyerSelect}
                                    onCreateNew={(search) => setModal({ type: 'customer', data: { name: search } })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-10">
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Legal Receiver Hub *</label>
                                <input name="buyer_company_name" value={invoice.buyer_company_name} onChange={handleChange} className="w-full bg-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/10 border border-slate-50 shadow-inner" placeholder="e.g. AD Trading" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Tax Registry Code *</label>
                                <input name="buyer_vat_number" value={invoice.buyer_vat_number} onChange={handleChange} className="w-full bg-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/10 border border-slate-50 shadow-inner" placeholder="300987654321003" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Physical Delivery Zip *</label>
                                <input name="buyer_address" value={invoice.buyer_address} onChange={handleChange} className="w-full bg-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/10 border border-slate-50 shadow-inner" placeholder="Al Reem Island, AD" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Secure Protocol ID</label>
                                <input name="buyer_peppol_id" value={invoice.buyer_peppol_id} onChange={handleChange} className="w-full bg-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium outline-none focus:bg-white focus:ring-2 focus:ring-teal-500/10 border border-slate-50 shadow-inner" placeholder="0088:098..." />
                            </div>
                        </div>
                    </div>

                    {/* Items */}
                    <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-100 shadow-lg shadow-slate-200/50 relative z-10 group">
                        <div className="flex items-center justify-between mb-8 md:mb-12">
                            <h3 className="text-[11px] font-semibold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                                <Icons.Package size={16} className="text-teal-600" /> <span>Asset Inventory</span>
                            </h3>
                            <button onClick={addItem} className="w-9 h-9 md:w-11 md:h-11 bg-teal-50 text-teal-700 rounded-xl flex items-center justify-center hover:bg-teal-600 hover:text-white transition-all shadow-sm active:scale-95 cursor-pointer group/add">
                                <Icons.Plus size={18} className="group-hover/add:rotate-90 transition-transform" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 gap-6 md:gap-10">
                            <AnimatePresence mode="popLayout">
                                {invoice.items.map((item, i) => (
                                    <motion.div key={i} initial={{ opacity: 0, scale: 0.98, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, x: 50 }} className="p-5 md:p-6 bg-slate-50/40 rounded-2xl border border-slate-100/60 relative group/item shadow-sm transition-all hover:bg-white hover:shadow-md hover:border-slate-200">
                                        
                                        <div className="mb-6 md:mb-8">
                                            <SearchableDropdown 
                                                options={products} 
                                                labelKey="product_name" 
                                                placeholder="Bridge Saved SKU..." 
                                                onSelect={(prod) => handleProductSelect(prod, i)}
                                                onCreateNew={(search) => setModal({ type: 'product', index: i, data: { product_name: search } })}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 mb-6 md:mb-8">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Base Description *</label>
                                                <input name="product_name" value={item.product_name} onChange={(e) => handleItemChange(i, e)} className="w-full bg-white border border-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium outline-none focus:ring-2 focus:ring-teal-500/10 shadow-sm" placeholder="Core Product Code" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Specifications Ledger</label>
                                                <input name="description" value={item.description} onChange={(e) => handleItemChange(i, e)} className="w-full bg-white border border-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 md:px-5 text-sm font-medium text-slate-600 outline-none focus:ring-2 focus:ring-teal-500/10 shadow-sm" placeholder="Optional Meta..." />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4 md:gap-8">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Units</label>
                                                <input name="qty" type="number" min="1" value={item.qty} onChange={(e) => handleItemChange(i, e)} className="w-full bg-white border border-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 text-sm font-medium outline-none focus:ring-2 focus:ring-teal-500/10 text-center shadow-sm" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">Rate Hub</label>
                                                <input name="price" type="number" min="0" step="0.01" value={item.price} onChange={(e) => handleItemChange(i, e)} className="w-full bg-white border border-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 text-sm font-medium outline-none focus:ring-2 focus:ring-teal-500/10 text-center shadow-sm" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1 opacity-80">VAT %</label>
                                                <input name="vat" type="number" min="0" value={item.vat} onChange={(e) => handleItemChange(i, e)} className="w-full bg-white border border-slate-50 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-4 text-sm font-medium outline-none focus:ring-2 focus:ring-teal-500/10 text-center shadow-sm" />
                                            </div>
                                        </div>
                                        
                                        <button onClick={() => removeItem(i)} className="absolute -top-3 -right-3 w-8 h-8 md:w-10 md:h-10 bg-white border border-slate-100 rounded-full flex items-center justify-center text-rose-500 lg:opacity-0 group-hover/item:opacity-100 transition-all hover:bg-rose-500 hover:text-white shadow-md cursor-pointer z-10 group/del">
                                            <Icons.X size={16} className="group-hover/del:rotate-90 transition-transform" />
                                        </button>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-8 relative z-0">
                    <div className="bg-slate-900 rounded-2xl p-6 md:p-7 text-white shadow-xl shadow-slate-200/60 lg:sticky lg:top-28 overflow-hidden group">
                        <div className="relative z-10">
                            <h3 className="text-base md:text-lg font-semibold tracking-tight mb-6 leading-none">Global Summary</h3>
                            <div className="space-y-5 md:space-y-7">
                                <div className="flex justify-between items-center text-slate-400 group-hover:translate-x-1 transition-transform">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">Gross Revenue</span>
                                    <span className="text-sm md:text-base font-semibold text-white tabular-nums leading-none">
                                        <span className="text-[10px] opacity-40 mr-1">AED</span>
                                        {totals.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center text-slate-400 group-hover:translate-x-1 transition-transform delay-75">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">Tax Protocol</span>
                                    <span className="text-sm md:text-base font-semibold text-teal-300 tabular-nums leading-none">
                                        <span className="text-[10px] opacity-40 mr-1">AED</span>
                                        {totals.vat.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                                <div className="h-px bg-white/10 my-4 shadow-xl" />
                                <div className="flex flex-col space-y-4 pt-4">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-400/70 leading-none">Invoice Total</span>
                                    <div className="text-left">
                                        <div className="flex items-baseline space-x-2">
                                            <span className="text-xs font-semibold text-teal-300">AED</span>
                                            <p className="text-2xl md:text-3xl font-semibold tracking-tight leading-none tabular-nums">{totals.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-[100px] group-hover:scale-110 transition-transform duration-1000" />
                        <Icons.ShieldCheck size={140} className="absolute -bottom-10 -right-10 text-white/5 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
                    </div>
                </div>
            </div>

            {/* Quick Add Modal */}
            <AnimatePresence>
                {modal.type && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-xl">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
                                    Create New {modal.type === 'company' ? 'Supplier' : modal.type === 'customer' ? 'Buyer' : 'Item'}
                                </h3>
                                <button onClick={() => setModal({ type: null, data: {} })} className="text-slate-400 hover:text-slate-900"><Icons.X size={18} /></button>
                            </div>
                            <form onSubmit={handleModalSubmit} className="p-6 space-y-4 bg-slate-50/50">
                                {modal.type !== 'product' && (
                                    <>
                                        <div>
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Company Name *</label>
                                            <input required value={modal.data.company_name || modal.data.name || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, [modal.type === 'company' ? 'company_name' : 'name']: e.target.value } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">VAT Number *</label>
                                            <input required value={modal.data.vat_number || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, vat_number: e.target.value } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" />
                                        </div>
                                        {modal.type === 'company' && (
                                            <div>
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Trade License *</label>
                                                <input required value={modal.data.trade_license || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, trade_license: e.target.value } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" />
                                            </div>
                                        )}
                                        {modal.type === 'company' && (
                                            <div>
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Email</label>
                                                <input value={modal.data.contact?.email || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, contact: { ...modal.data.contact, email: e.target.value } } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" placeholder="contact@company.com" />
                                            </div>
                                        )}
                                        <div className="flex space-x-2">
                                            <div className="flex-1">
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Street *</label>
                                                <input required value={modal.data.address?.street || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, address: { ...modal.data.address, street: e.target.value } } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" />
                                            </div>
                                            <div className="flex-1">
                                                <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">City *</label>
                                                <input required value={modal.data.address?.city || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, address: { ...modal.data.address, city: e.target.value } } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Peppol ID</label>
                                            <input value={modal.data.peppol_id || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, peppol_id: e.target.value } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" />
                                        </div>
                                    </>
                                )}
                                {modal.type === 'product' && (
                                    <>
                                        <div>
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Product Name *</label>
                                            <input required value={modal.data.product_name || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, product_name: e.target.value } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Description</label>
                                            <input value={modal.data.description || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, description: e.target.value } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">Default Price (AED) *</label>
                                            <input required type="number" step="0.01" min="0" value={modal.data.price || ''} onChange={e => setModal({ ...modal, data: { ...modal.data, price: e.target.value } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider ml-1">VAT Rate (%) *</label>
                                            <select required value={modal.data.vat_rate !== undefined ? modal.data.vat_rate : 5} onChange={e => setModal({ ...modal, data: { ...modal.data, vat_rate: parseInt(e.target.value) } })} className="w-full bg-white border-none rounded-xl mt-1 py-3 px-4 text-sm font-bold outline-none">
                                                <option value={5}>5%</option>
                                                <option value={0}>0%</option>
                                            </select>
                                        </div>
                                    </>
                                )}
                                <div className="pt-4 flex justify-end space-x-3">
                                    <button type="button" onClick={() => setModal({ type: null, data: {} })} className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-200/50 hover:bg-slate-200 cursor-pointer transition-colors">Cancel</button>
                                    <button type="submit" className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 uppercase tracking-wider cursor-pointer shadow-md shadow-teal-500/20">Save & Apply</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
