import axios from "axios";
import { handleUnauthorized, hasValidToken } from "../utils/auth";

/**
 * Base API instance
 * (adjust baseURL if needed)
 */
const api = axios.create({
    baseURL: "http://localhost:5001/api", // change if different
});

/**
 * Attach JWT token automatically
 */
api.interceptors.request.use((config) => {
    if (!hasValidToken()) {
        handleUnauthorized();
        return Promise.reject(new axios.Cancel("Session expired"));
    }

    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response?.status === 401) {
            handleUnauthorized();
        }
        return Promise.reject(error);
    }
);

/* ======================================================
   ADMIN APIs
   ====================================================== */

/**
 * 📊 Admin dashboard stats
 * GET /admin/stats
 */
export const fetchAdminStats = async () => {
    const res = await api.get("/admin/stats");
    return res.data;
};

/**
 * 👥 Get all users
 * GET /admin/users
 */
export const fetchAllUsers = async () => {
    const res = await api.get("/admin/users");
    return res.data;
};

export const updateUserStatus = async (id, isActive) => {
    const res = await api.put(`/admin/users/${id}/status`, { is_active: isActive });
    return res.data;
};

/**
 * ➕ Create new user (Admin only)
 * POST /admin/users
 */
export const createUser = async (userData) => {
    const res = await api.post("/admin/users", userData);
    return res.data;
};

/**
 * 🧾 Get all invoices
 * GET /admin/invoices
 */
export const fetchAllInvoices = async () => {
    const res = await api.get("/admin/invoices");
    return res.data;
};

/**
 * 🔍 Get single invoice (admin view)
 * GET /admin/invoices/:id
 */
export const fetchAdminInvoiceById = async (id) => {
    const res = await api.get(`/admin/invoices/${id}`);
    return res.data;
};

export const updateInvoiceStatus = async (id, status) => {
    const res = await api.put(`/admin/invoices/${id}/status`, { status });
    return res.data;
};

/**
 * 🔍 Global search
 */
export const searchGlobal = async (q) => {
    const res = await api.get(`/admin/search?q=${q}`);
    return res.data;
};

/**
 * 🏢 Company Management APIs
 */

/**
 * 📋 Get all companies
 * GET /companies
 */
export const getCompanies = async () => {
    const res = await api.get("/companies");
    return res.data;
};

/**
 * ➕ Create company
 * POST /companies
 */
export const createCompany = async (companyData) => {
    const res = await api.post("/companies", companyData);
    return res.data;
};

/**
 * 🔍 Get company by ID
 * GET /companies/:id
 */
export const getCompanyById = async (id) => {
    const res = await api.get(`/companies/${id}`);
    return res.data;
};

/**
 * ✏️ Update company
 * PUT /companies/:id
 */
export const updateCompany = async (id, companyData) => {
    const res = await api.put(`/companies/${id}`, companyData);
    return res.data;
};

/**
 * 🗑️ Delete company
 * DELETE /companies/:id
 */
export const deleteCompany = async (id) => {
    const res = await api.delete(`/companies/${id}`);
    return res.data;
};

/**
 * 👥 Customer Management APIs
 */

/**
 * 📋 Get all customers
 * GET /customers
 */
export const getCustomers = async (params = {}) => {
    const res = await api.get("/customers", { params });
    return res.data;
};

/**
 * ➕ Create customer
 * POST /customers
 */
export const createCustomer = async (customerData) => {
    const res = await api.post("/customers", customerData);
    return res.data;
};

/**
 * 🔍 Get customer by ID
 * GET /customers/:id
 */
export const getCustomerById = async (id) => {
    const res = await api.get(`/customers/${id}`);
    return res.data;
};

/**
 * ✏️ Update customer
 * PUT /customers/:id
 */
export const updateCustomer = async (id, customerData) => {
    const res = await api.put(`/customers/${id}`, customerData);
    return res.data;
};

/**
 * 🗑️ Delete customer
 * DELETE /customers/:id
 */
export const deleteCustomer = async (id) => {
    const res = await api.delete(`/customers/${id}`);
    return res.data;
};

/**
 * 📦 Product Management APIs
 */

/**
 * 📋 Get all products
 * GET /products
 */
export const getProducts = async (params = {}) => {
    const res = await api.get("/products", { params });
    return res.data;
};

/**
 * ➕ Create product
 * POST /products
 */
export const createProduct = async (productData) => {
    const res = await api.post("/products", productData);
    return res.data;
};

/**
 * 🔍 Get product by ID
 * GET /products/:id
 */
export const getProductById = async (id) => {
    const res = await api.get(`/products/${id}`);
    return res.data;
};

/**
 * ✏️ Update product
 * PUT /products/:id
 */
export const updateProduct = async (id, productData) => {
    const res = await api.put(`/products/${id}`, productData);
    return res.data;
};

/**
 * 🗑️ Delete product
 * DELETE /products/:id
 */
export const deleteProduct = async (id) => {
    const res = await api.delete(`/products/${id}`);
    return res.data;
};

export default {
    fetchAdminStats,
    fetchAllUsers,
    updateUserStatus,
    createUser,
    fetchAllInvoices,
    fetchAdminInvoiceById,
    updateInvoiceStatus,
    searchGlobal,
    getCompanies,
    createCompany,
    getCompanyById,
    updateCompany,
    deleteCompany,
    getCustomers,
    createCustomer,
    getCustomerById,
    updateCustomer,
    deleteCustomer,
    getProducts,
    createProduct,
    getProductById,
    updateProduct,
    deleteProduct
};
