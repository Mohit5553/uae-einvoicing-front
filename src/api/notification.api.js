import axios from "axios";
import { handleUnauthorized, hasValidToken } from "../utils/auth";

const API_URL = "http://localhost:5001/api/notifications";

const getHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
});

const handleNotificationError = (error) => {
    if (error?.response?.status === 401 || !hasValidToken()) {
        handleUnauthorized();
    }
    throw error;
};

export const fetchNotifications = async () => {
    try {
        const res = await axios.get(API_URL, getHeaders());
        return res.data;
    } catch (error) {
        return handleNotificationError(error);
    }
};

export const markRead = async (id) => {
    try {
        const res = await axios.put(`${API_URL}/${id}/read`, {}, getHeaders());
        return res.data;
    } catch (error) {
        return handleNotificationError(error);
    }
};

export const markAllAsRead = async () => {
    try {
        const res = await axios.put(`${API_URL}/mark-all-read`, {}, getHeaders());
        return res.data;
    } catch (error) {
        return handleNotificationError(error);
    }
};
