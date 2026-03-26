// import React from "react";
// import { NavLink } from "react-router-dom";
// // import ProtectedLayout from "./ProtectedLayout";



// export default function SupplierLayout({ children }) {
//     const linkClass = ({ isActive }) =>
//         `px-4 py-2 rounded-md text-sm font-medium transition
//      ${isActive
//             ? "bg-blue-600 text-white"
//             : "text-gray-700 hover:bg-gray-100"
//         }`;

//     return (
//         <div className="min-h-screen bg-gray-100 flex flex-col">

//             {/* Header */}
//             <header className="bg-slate-900 text-white px-6 py-4">
//                 <h2 className="text-lg font-semibold tracking-wide">
//                     UAE e-Invoicing – Supplier
//                 </h2>
//             </header>

//             {/* Navigation */}
//             <nav className="bg-white border-b px-6 py-3">
//                 <div className="flex gap-3">
//                     <NavLink to="/" className={linkClass}>
//                         Dashboard
//                     </NavLink>

//                     <NavLink to="/supplier/invoices" className={linkClass}>
//                         Invoices
//                     </NavLink>

//                     <NavLink to="/supplier/create-invoice" className={linkClass}>
//                         Create Invoice
//                     </NavLink>
//                 </div>
//             </nav>

//             {/* Page Content */}
//             <main className="flex-1 p-6">
//                 {children}
//             </main>

//         </div>
//     );
// }
