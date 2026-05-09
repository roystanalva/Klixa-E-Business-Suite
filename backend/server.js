const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDb } = require('./database');

const itemsRouter = require('./routes/items');
const ordersRouter = require('./routes/orders');
const customersRouter = require('./routes/customers');
const suppliersRouter = require('./routes/suppliers');
const dashboardRouter = require('./routes/dashboard');
const accountsRouter = require('./routes/accounts');
const journalRouter = require('./routes/journal');
const apRouter = require('./routes/ap');
const arRouter = require('./routes/ar');
const purchaseOrdersRouter = require('./routes/purchase-orders');
const departmentsRouter = require('./routes/departments');
const employeesRouter = require('./routes/employees');
const quotesRouter = require('./routes/quotes');
const reportsRouter = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/items', itemsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/customers', customersRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/accounts', accountsRouter);
app.use('/api/journal', journalRouter);
app.use('/api/ap', apRouter);
app.use('/api/ar', arRouter);
app.use('/api/purchase-orders', purchaseOrdersRouter);
app.use('/api/departments', departmentsRouter);
app.use('/api/employees', employeesRouter);
app.use('/api/quotes', quotesRouter);
app.use('/api/reports', reportsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const frontendPath = path.join(__dirname, 'public');
app.use(express.static(frontendPath));
app.get('*', (req, res) => {
  const indexPath = path.join(frontendPath, 'index.html');
  if (require('fs').existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ error: 'Frontend not built. Run: cd frontend && npm run build' });
  }
});

async function start() {
  await getDb();
  app.listen(PORT, () => {
    console.log(`Klixa E-Business Suite running on http://localhost:${PORT}`);
  });
}

start().catch(console.error);
