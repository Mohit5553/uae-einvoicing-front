import { jwtDecode } from "jwt-decode";

export const clearAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    localStorage.removeItem("role");
};

export const getToken = () => localStorage.getItem("token");

export const getDecodedToken = () => {
    const token = getToken();
    if (!token) return null;

    try {
        return jwtDecode(token);
    } catch {
        clearAuth();
        return null;
    }
};

export const isTokenExpired = (decodedToken) => {
    if (!decodedToken?.exp) return false;
    return decodedToken.exp * 1000 <= Date.now();
};

export const hasValidToken = () => {
    const decodedToken = getDecodedToken();
    if (!decodedToken) return false;

    if (isTokenExpired(decodedToken)) {
        clearAuth();
        return false;
    }

    return true;
};

export const getRole = () => {
    const decodedToken = getDecodedToken();
    if (!decodedToken || isTokenExpired(decodedToken)) {
        clearAuth();
        return null;
    }

    return decodedToken.role || null;
};

export const redirectToLogin = () => {
    if (window.location.pathname !== "/login") {
        window.location.href = "/login";
    }
};

export const handleUnauthorized = () => {
    clearAuth();
    redirectToLogin();
};

export const isAuthenticated = () => hasValidToken();
