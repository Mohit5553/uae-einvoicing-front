export const sidebarConfig = {
    SUPPLIER: [
        { label: "Dashboard", path: "/supplier/dashboard", icon: "LayoutDashboard" },
        { label: "Invoices", path: "/supplier/invoices", icon: "FileText" },
        { label: "Create Invoice", path: "/supplier/create-invoice", icon: "PlusCircle" },
    ],

    ASP: [
        { label: "Dashboard", path: "/asp/dashboard", icon: "LayoutDashboard" },
    ],

    BUYER: [
        { label: "Dashboard", path: "/buyer/dashboard", icon: "LayoutDashboard" },
    ],

    FTA: [
        { label: "VAT Reports", path: "/tax/reports", icon: "BarChart3" },
    ],

    ADMIN: [
        { label: "Dashboard", path: "/admin/dashboard", icon: "LayoutDashboard" },
        { label: "All Users", path: "/admin/users", icon: "Users" },
        { label: "All Invoices", path: "/admin/invoices", icon: "FileText" },
        { label: "Companies", path: "/admin/companies", icon: "Building2" },
        { label: "Customers", path: "/admin/customers", icon: "UserCircle" },
        { label: "Products", path: "/admin/products", icon: "Package" },
    ],
};
