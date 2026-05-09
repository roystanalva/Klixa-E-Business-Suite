const { getDb, queryOne, execute, saveDb } = require('./database');
const { v4: uuidv4 } = require('uuid');

async function seed() {
  await getDb();

  const existingCount = queryOne(`SELECT COUNT(*) as count FROM suppliers`).count;
  if (existingCount > 0) {
    console.log('Database already seeded.');
    return;
  }

  console.log('Seeding database...');

  const suppliers = [
    { id: uuidv4(), name: 'TechSupply Co.', contact_name: 'John Smith', email: 'john@techsupply.com', phone: '555-0101', address: '100 Industrial Blvd', city: 'Austin', state: 'TX', zip: '78701', payment_terms: 'Net 30' },
    { id: uuidv4(), name: 'Global Parts Inc.', contact_name: 'Sarah Lee', email: 'sarah@globalparts.com', phone: '555-0102', address: '200 Commerce Dr', city: 'Dallas', state: 'TX', zip: '75201', payment_terms: 'Net 45' },
    { id: uuidv4(), name: 'Office Essentials', contact_name: 'Mike Brown', email: 'mike@officeessentials.com', phone: '555-0103', address: '50 Business Park', city: 'Houston', state: 'TX', zip: '77001', payment_terms: 'Net 30' },
  ];

  const items = [
    { id: uuidv4(), item_code: 'LAP-001', name: 'Laptop Pro 15"', description: 'High-performance laptop with 16GB RAM', category: 'Electronics', unit_price: 1499.99, cost_price: 1100.00, current_stock: 45, min_stock: 10, max_stock: 200, reorder_point: 20, supplier_id: suppliers[0].id, location: 'Aisle-A-01' },
    { id: uuidv4(), item_code: 'MON-002', name: '27" 4K Monitor', description: 'Ultra HD monitor for professionals', category: 'Electronics', unit_price: 499.99, cost_price: 350.00, current_stock: 30, min_stock: 5, max_stock: 100, reorder_point: 10, supplier_id: suppliers[0].id, location: 'Aisle-A-02' },
    { id: uuidv4(), item_code: 'KEY-003', name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard', category: 'Accessories', unit_price: 89.99, cost_price: 55.00, current_stock: 120, min_stock: 20, max_stock: 500, reorder_point: 30, supplier_id: suppliers[1].id, location: 'Aisle-B-01' },
    { id: uuidv4(), item_code: 'MOU-004', name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', category: 'Accessories', unit_price: 39.99, cost_price: 22.00, current_stock: 200, min_stock: 30, max_stock: 600, reorder_point: 50, supplier_id: suppliers[1].id, location: 'Aisle-B-02' },
    { id: uuidv4(), item_code: 'DES-005', name: 'Standing Desk', description: 'Electric height-adjustable desk', category: 'Furniture', unit_price: 799.99, cost_price: 520.00, current_stock: 15, min_stock: 3, max_stock: 50, reorder_point: 5, supplier_id: suppliers[2].id, location: 'WH-C-01' },
    { id: uuidv4(), item_code: 'CHA-006', name: 'Ergonomic Chair', description: 'Premium office chair with lumbar support', category: 'Furniture', unit_price: 599.99, cost_price: 380.00, current_stock: 25, min_stock: 5, max_stock: 80, reorder_point: 10, supplier_id: suppliers[2].id, location: 'WH-C-02' },
    { id: uuidv4(), item_code: 'SSD-007', name: '1TB NVMe SSD', description: 'High-speed solid state drive', category: 'Components', unit_price: 129.99, cost_price: 85.00, current_stock: 80, min_stock: 15, max_stock: 300, reorder_point: 25, supplier_id: suppliers[0].id, location: 'Aisle-A-03' },
    { id: uuidv4(), item_code: 'RAM-008', name: '32GB DDR5 RAM', description: 'High-performance memory module', category: 'Components', unit_price: 159.99, cost_price: 105.00, current_stock: 60, min_stock: 10, max_stock: 200, reorder_point: 20, supplier_id: suppliers[0].id, location: 'Aisle-A-03' },
  ];

  const customers = [
    { id: uuidv4(), name: 'Acme Corporation', email: 'orders@acme.com', phone: '555-1001', address: '1 Main Street', city: 'New York', state: 'NY', zip: '10001', credit_limit: 50000 },
    { id: uuidv4(), name: 'Globex Industries', email: 'procurement@globex.com', phone: '555-1002', address: '500 Oak Avenue', city: 'Chicago', state: 'IL', zip: '60601', credit_limit: 75000 },
    { id: uuidv4(), name: 'Initech Solutions', email: 'buy@initech.com', phone: '555-1003', address: '200 Tech Park', city: 'San Francisco', state: 'CA', zip: '94105', credit_limit: 35000 },
  ];

  // Chart of Accounts
  const accounts = [
    { id: uuidv4(), account_code: '1000', account_name: 'Current Assets', account_type: 'Asset', is_header: 1 },
    { id: uuidv4(), account_code: '1100', account_name: 'Cash', account_type: 'Asset', parent_id: null, is_header: 0 },
    { id: uuidv4(), account_code: '1200', account_name: 'Accounts Receivable', account_type: 'Asset', parent_id: null, is_header: 0 },
    { id: uuidv4(), account_code: '1300', account_name: 'Inventory', account_type: 'Asset', parent_id: null, is_header: 0 },
    { id: uuidv4(), account_code: '2000', account_name: 'Current Liabilities', account_type: 'Liability', is_header: 1 },
    { id: uuidv4(), account_code: '2100', account_name: 'Accounts Payable', account_type: 'Liability', parent_id: null, is_header: 0 },
    { id: uuidv4(), account_code: '3000', account_name: 'Revenue', account_type: 'Revenue', is_header: 1 },
    { id: uuidv4(), account_code: '3100', account_name: 'Sales Revenue', account_type: 'Revenue', parent_id: null, is_header: 0 },
    { id: uuidv4(), account_code: '4000', account_name: 'Operating Expenses', account_type: 'Expense', is_header: 1 },
    { id: uuidv4(), account_code: '4100', account_name: 'Salaries', account_type: 'Expense', parent_id: null, is_header: 0 },
    { id: uuidv4(), account_code: '4200', account_name: 'Rent', account_type: 'Expense', parent_id: null, is_header: 0 },
    { id: uuidv4(), account_code: '5000', account_name: 'Equity', account_type: 'Equity', is_header: 1 },
    { id: uuidv4(), account_code: '5100', account_name: 'Retained Earnings', account_type: 'Equity', parent_id: null, is_header: 0 },
  ];

  // Set parent_ids for child accounts under headers
  accounts[1].parent_id = accounts[0].id;
  accounts[2].parent_id = accounts[0].id;
  accounts[3].parent_id = accounts[0].id;
  accounts[5].parent_id = accounts[4].id;
  accounts[7].parent_id = accounts[6].id;
  accounts[9].parent_id = accounts[8].id;
  accounts[10].parent_id = accounts[8].id;
  accounts[12].parent_id = accounts[11].id;

  // Departments
  const departments = [
    { id: uuidv4(), code: 'IT', name: 'Information Technology', description: 'IT Infrastructure and Support' },
    { id: uuidv4(), code: 'HR', name: 'Human Resources', description: 'Personnel and Administration' },
    { id: uuidv4(), code: 'FIN', name: 'Finance', description: 'Financial Operations' },
    { id: uuidv4(), code: 'OPS', name: 'Operations', description: 'Warehouse and Logistics' },
    { id: uuidv4(), code: 'SALES', name: 'Sales', description: 'Sales and Customer Relations' },
  ];

  // Employees
  const employees = [
    { id: uuidv4(), employee_number: 'EMP-001', first_name: 'Alice', last_name: 'Johnson', email: 'alice.j@oracleebs.com', phone: '555-2001', department_id: departments[4].id, job_title: 'Sales Manager', salary: 95000, hire_date: '2021-03-15' },
    { id: uuidv4(), employee_number: 'EMP-002', first_name: 'Bob', last_name: 'Williams', email: 'bob.w@oracleebs.com', phone: '555-2002', department_id: departments[3].id, job_title: 'Warehouse Supervisor', salary: 68000, hire_date: '2022-01-10' },
    { id: uuidv4(), employee_number: 'EMP-003', first_name: 'Carol', last_name: 'Davis', email: 'carol.d@oracleebs.com', phone: '555-2003', department_id: departments[0].id, job_title: 'IT Administrator', salary: 82000, hire_date: '2020-06-01' },
    { id: uuidv4(), employee_number: 'EMP-004', first_name: 'David', last_name: 'Miller', email: 'david.m@oracleebs.com', phone: '555-2004', department_id: departments[2].id, job_title: 'Accountant', salary: 72000, hire_date: '2022-09-20' },
    { id: uuidv4(), employee_number: 'EMP-005', first_name: 'Eve', last_name: 'Wilson', email: 'eve.w@oracleebs.com', phone: '555-2005', department_id: departments[1].id, job_title: 'HR Coordinator', salary: 58000, hire_date: '2023-04-05' },
  ];

  // Link managers
  departments[4].manager_id = employees[0].id;
  departments[3].manager_id = employees[1].id;
  departments[0].manager_id = employees[2].id;
  departments[2].manager_id = employees[3].id;
  departments[1].manager_id = employees[4].id;

  // Ensure all parent_id are defined
  for (const a of accounts) { if (a.parent_id === undefined) a.parent_id = null; }

  // Insert all seed data
  for (const s of suppliers) {
    execute(`INSERT OR IGNORE INTO suppliers (id, name, contact_name, email, phone, address, city, state, zip, payment_terms) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [s.id, s.name, s.contact_name, s.email, s.phone, s.address, s.city, s.state, s.zip, s.payment_terms]);
  }
  for (const i of items) {
    execute(`INSERT OR IGNORE INTO items (id, item_code, name, description, category, unit_price, cost_price, current_stock, min_stock, max_stock, reorder_point, supplier_id, location) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [i.id, i.item_code, i.name, i.description, i.category, i.unit_price, i.cost_price, i.current_stock, i.min_stock, i.max_stock, i.reorder_point, i.supplier_id, i.location]);
  }
  for (const c of customers) {
    execute(`INSERT OR IGNORE INTO customers (id, name, email, phone, address, city, state, zip, credit_limit) VALUES (?,?,?,?,?,?,?,?,?)`,
      [c.id, c.name, c.email, c.phone, c.address, c.city, c.state, c.zip, c.credit_limit]);
  }
  for (const a of accounts) {
    execute(`INSERT OR IGNORE INTO chart_of_accounts (id, account_code, account_name, account_type, parent_id, is_header) VALUES (?,?,?,?,?,?)`,
      [a.id, a.account_code, a.account_name, a.account_type, a.parent_id, a.is_header]);
  }
  for (const d of departments) {
    execute(`INSERT OR IGNORE INTO departments (id, code, name, description, manager_id) VALUES (?,?,?,?,?)`,
      [d.id, d.code, d.name, d.description, d.manager_id]);
  }
  for (const e of employees) {
    execute(`INSERT OR IGNORE INTO employees (id, employee_number, first_name, last_name, email, phone, department_id, job_title, salary, hire_date) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [e.id, e.employee_number, e.first_name, e.last_name, e.email, e.phone, e.department_id, e.job_title, e.salary, e.hire_date]);
  }

  saveDb();
  console.log('Seed complete: 3 suppliers, 8 items, 3 customers, 13 accounts, 5 departments, 5 employees');
}

seed().catch(console.error);
