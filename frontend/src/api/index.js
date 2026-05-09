const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

function qs(params) {
  const clean = Object.fromEntries(Object.entries(params).filter(([,v]) => v !== undefined && v !== ''));
  const s = new URLSearchParams(clean).toString();
  return s ? '?' + s : '';
}

export const api = {
  getDashboard: () => request('/dashboard'),

  getItems: (p = {}) => request(`/items${qs(p)}`),
  getItem: (id) => request(`/items/${id}`),
  createItem: (data) => request('/items', { method: 'POST', body: JSON.stringify(data) }),
  updateItem: (id, data) => request(`/items/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteItem: (id) => request(`/items/${id}`, { method: 'DELETE' }),
  getCategories: () => request('/items/categories/list'),

  getOrders: (p = {}) => request(`/orders${qs(p)}`),
  getOrder: (id) => request(`/orders/${id}`),
  createOrder: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  updateOrder: (id, data) => request(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateOrderStatus: (id, status) => request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  deleteOrder: (id) => request(`/orders/${id}`, { method: 'DELETE' }),

  getCustomers: (p = {}) => request(`/customers${qs(p)}`),
  getCustomer: (id) => request(`/customers/${id}`),
  createCustomer: (data) => request('/customers', { method: 'POST', body: JSON.stringify(data) }),
  updateCustomer: (id, data) => request(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCustomer: (id) => request(`/customers/${id}`, { method: 'DELETE' }),

  getSuppliers: (p = {}) => request(`/suppliers${qs(p)}`),
  getSupplier: (id) => request(`/suppliers/${id}`),
  createSupplier: (data) => request('/suppliers', { method: 'POST', body: JSON.stringify(data) }),
  updateSupplier: (id, data) => request(`/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSupplier: (id) => request(`/suppliers/${id}`, { method: 'DELETE' }),

  // Chart of Accounts
  getAccounts: (p = {}) => request(`/accounts${qs(p)}`),
  getAccount: (id) => request(`/accounts/${id}`),
  createAccount: (data) => request('/accounts', { method: 'POST', body: JSON.stringify(data) }),
  updateAccount: (id, data) => request(`/accounts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAccount: (id) => request(`/accounts/${id}`, { method: 'DELETE' }),
  getAccountTypes: () => request('/accounts/types'),

  // Journal Entries
  getJournals: (p = {}) => request(`/journal${qs(p)}`),
  getJournal: (id) => request(`/journal/${id}`),
  createJournal: (data) => request('/journal', { method: 'POST', body: JSON.stringify(data) }),
  deleteJournal: (id) => request(`/journal/${id}`, { method: 'DELETE' }),

  // AP Invoices
  getAPInvoices: (p = {}) => request(`/ap${qs(p)}`),
  getAPInvoice: (id) => request(`/ap/${id}`),
  createAPInvoice: (data) => request('/ap', { method: 'POST', body: JSON.stringify(data) }),
  payAPInvoice: (id, amount) => request(`/ap/${id}/pay`, { method: 'PUT', body: JSON.stringify({ amount }) }),
  updateAPStatus: (id, status) => request(`/ap/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  deleteAPInvoice: (id) => request(`/ap/${id}`, { method: 'DELETE' }),

  // AR Invoices
  getARInvoices: (p = {}) => request(`/ar${qs(p)}`),
  getARInvoice: (id) => request(`/ar/${id}`),
  createARInvoice: (data) => request('/ar', { method: 'POST', body: JSON.stringify(data) }),
  receiveARPayment: (id, amount) => request(`/ar/${id}/receive`, { method: 'PUT', body: JSON.stringify({ amount }) }),
  updateARStatus: (id, status) => request(`/ar/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  deleteARInvoice: (id) => request(`/ar/${id}`, { method: 'DELETE' }),

  // Purchase Orders
  getPurchaseOrders: (p = {}) => request(`/purchase-orders${qs(p)}`),
  getPurchaseOrder: (id) => request(`/purchase-orders/${id}`),
  createPurchaseOrder: (data) => request('/purchase-orders', { method: 'POST', body: JSON.stringify(data) }),
  updatePOStatus: (id, status) => request(`/purchase-orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  updatePO: (id, data) => request(`/purchase-orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePurchaseOrder: (id) => request(`/purchase-orders/${id}`, { method: 'DELETE' }),

  // Departments
  getDepartments: (p = {}) => request(`/departments${qs(p)}`),
  getDepartment: (id) => request(`/departments/${id}`),
  createDepartment: (data) => request('/departments', { method: 'POST', body: JSON.stringify(data) }),
  updateDepartment: (id, data) => request(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDepartment: (id) => request(`/departments/${id}`, { method: 'DELETE' }),

  // Employees
  getEmployees: (p = {}) => request(`/employees${qs(p)}`),
  getEmployee: (id) => request(`/employees/${id}`),
  createEmployee: (data) => request('/employees', { method: 'POST', body: JSON.stringify(data) }),
  updateEmployee: (id, data) => request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEmployee: (id) => request(`/employees/${id}`, { method: 'DELETE' }),

  // Quotes
  getQuotes: (p = {}) => request(`/quotes${qs(p)}`),
  getQuote: (id) => request(`/quotes/${id}`),
  createQuote: (data) => request('/quotes', { method: 'POST', body: JSON.stringify(data) }),
  updateQuoteStatus: (id, status) => request(`/quotes/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  deleteQuote: (id) => request(`/quotes/${id}`, { method: 'DELETE' }),

  // Reports
  getPaymentsSummary: () => request('/reports'),
  getInventoryValuation: () => request('/reports/inventory-valuation'),
  getSalesReport: () => request('/reports/sales'),
};
