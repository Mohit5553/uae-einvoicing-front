import React from "react";

export default function InvoiceStatusBadge({ status }) {
    const colors = {
        CREATED: "bg-blue-100 text-blue-700",
        VALIDATED: "bg-indigo-100 text-indigo-700",
        SENT: "bg-amber-100 text-amber-700",
        ACCEPTED: "bg-green-100 text-green-700",
        REJECTED: "bg-red-100 text-red-700"
    };

    return (
        <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${colors[status] || "bg-gray-100 text-gray-600"
                }`}
        >
            {status}
        </span>
    );
}
