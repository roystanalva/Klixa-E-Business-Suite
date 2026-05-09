Klixa E-Business Suite
=======================

A full-stack enterprise application inspired by Oracle E-Business Suite
featuring Order Management, Inventory, Financials, HR, and Purchasing.

HOW TO RUN
----------
Double-click RUN.bat (Windows) or RUN.ps1 (PowerShell).
Then open your browser to: http://localhost:3001

REQUIREMENTS
------------
- Node.js (v18 or later)
- A modern web browser (Chrome, Edge, Firefox)

MODULES
-------
Dashboard        - KPI metrics, recent activity, stock alerts
Orders           - Sales orders with status workflow
                 (Draft -> Submitted -> Approved -> Shipped -> Delivered)
Quotes           - Customer quotes with status workflow
Inventory        - Item management, stock levels, reorder points
Customers        - Customer accounts with credit limits
Suppliers        - Supplier management with payment terms

Purchase Orders  - PO creation, approval, receiving with auto stock update
Chart of Accounts- Account structure (Asset, Liability, Equity, Revenue, Expense)
Journal Entries  - Double-entry GL journals with debit/credit balancing
Accounts Payable - Supplier invoices with payment tracking
Accounts Receivable - Customer invoices with receipt tracking

Employees        - Employee records with department assignment
Departments      - Department hierarchy with manager assignment

Financial Reports - AP/AR aging, inventory valuation, sales analysis

SEED DATA
---------
- 8 inventory items      (Electronics, Accessories, Furniture, Components)
- 3 customers            (Acme Corp, Globex Industries, Initech)
- 3 suppliers            (TechSupply, Global Parts, Office Essentials)
- 13 chart of accounts   (Full account structure)
- 5 departments          (IT, HR, Finance, Operations, Sales)
- 5 employees            (Across all departments)
- 2 sample orders        (Pre-created with line items)

TECH STACK
----------
Frontend: React + Vite
Backend:  Node.js + Express
Database: SQLite (via sql.js)

API: All endpoints under http://localhost:3001/api/