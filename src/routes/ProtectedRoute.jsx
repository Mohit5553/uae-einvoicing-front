import React from "react";
import { Navigate } from "react-router-dom";
import { getRole, hasValidToken } from "../utils/auth";

export default function ProtectedRoute({ allowedRoles, children }) {
    const isAuthenticated = hasValidToken();
    const role = getRole();

    if (!isAuthenticated || !role) {
        return <Navigate to="/login" replace />;
    }

    // ✅ ADMIN can access everything
    if (role === "ADMIN") {
        return children;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return children;
}
