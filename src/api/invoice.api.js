import axios from "axios";
import { handleUnauthorized, hasValidToken } from "../utils/auth";

/* 1️⃣ CREATE AXIOS INSTANCE FIRST */
const API = axios.create({
    baseURL: "http://localhost:5001/api"
});

/* 2️⃣ THEN ADD INTERCEPTOR */
API.interceptors.request.use((config) => {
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

API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response?.status === 401) {
            handleUnauthorized();
        }
        return Promise.reject(error);
    }
);

/* 3️⃣ EXPORT FUNCTIONS */

// SUPPLIER
export const submitInvoice = (data) =>
    API.post("/invoice/submit", data);

export const fetchDashboardStats = async () => {
    const res = await API.get("/invoice/dashboard/stats");
    return res.data;
};

export const fetchInvoices = async () => {
    const res = await API.get("/invoice");
    return res.data;
};

export const fetchInvoiceById = async (id) => {
    const res = await API.get(`/invoice/${id}`);
    return res.data;
};

// ASP
export const fetchASPQueue = async () => {
    const res = await API.get("/invoice/asp/queue");
    return res.data;
};

export const validateInvoice = async (id) => {
    const res = await API.post(`/invoice/${id}/validate`);
    return res.data;
};

export const sendToPeppol = async (id) => {
    const res = await API.post(`/invoice/${id}/send-to-peppol`);
    return res.data;
};

export const checkPeppolStatus = async (id) => {
    const res = await API.get(`/invoice/${id}/peppol-status`);
    return res.data;
};

export const deliverInvoice = async (id) => {
    const res = await API.post(`/invoice/${id}/deliver`);
    return res.data;
};

// BUYER
export const fetchBuyerInvoices = async () => {
    const res = await API.get("/invoice/buyer/list");
    return res.data;
};

export const buyerAction = async (id, action) => {
    const res = await API.post(`/invoice/${id}/buyer-action`, { action });
    return res.data;
};

// SEND TO ASP
export const sendToASP = async (id) => {
    const res = await API.post(`/invoice/${id}/send-to-asp`);
    return res.data;
};
