import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './components/Layout/AppLayout';
import Dashboard from './components/Dashboard/Dashboard';
import OrderList from './components/Orders/OrderList';
import OrderDetail from './components/Orders/OrderDetail';
import InventoryList from './components/Inventory/InventoryList';
import CustomerList from './components/Customers/CustomerList';
import SupplierList from './components/Customers/SupplierList';
import ChartOfAccounts from './components/Financials/ChartOfAccounts';
import JournalEntries from './components/Financials/JournalEntries';
import APInvoices from './components/Financials/APInvoices';
import ARInvoices from './components/Financials/ARInvoices';
import PurchaseOrders from './components/Purchasing/PurchaseOrders';
import Departments from './components/HR/Departments';
import Employees from './components/HR/Employees';
import Quotes from './components/Sales/Quotes';
import Reports from './components/Reports/Reports';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/inventory" element={<InventoryList />} />
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/suppliers" element={<SupplierList />} />
          <Route path="/accounts" element={<ChartOfAccounts />} />
          <Route path="/journal" element={<JournalEntries />} />
          <Route path="/ap" element={<APInvoices />} />
          <Route path="/ar" element={<ARInvoices />} />
          <Route path="/purchase-orders" element={<PurchaseOrders />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/quotes" element={<Quotes />} />
          <Route path="/reports" element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
