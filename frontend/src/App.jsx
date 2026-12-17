import { useEffect, useState } from 'react';
import {
  fetchMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
} from './api';
import './App.css';

const initialForm = {
  name: '',
  batchNo: '',
  expiryDate: '',
  quantity: '',
  reorderLevel: '10',
  price: '',
};

function App() {
  const [medicines, setMedicines] = useState([]);
  const [allMedicines, setAllMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadMedicines = async (currentSearch = search, currentFilter = filter) => {
    try {
      setLoading(true);
      setError('');
      const [filteredRes, allRes] = await Promise.all([
        fetchMedicines(currentSearch, currentFilter),
        fetchMedicines('', 'all'),
      ]);
      setMedicines(filteredRes.data.data || []);
      setAllMedicines(allRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load medicines. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMedicines(search, filter);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, filter]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const payload = {
        ...form,
        quantity: Number(form.quantity),
        reorderLevel: Number(form.reorderLevel || 10),
        price: Number(form.price),
      };

      if (editingId) {
        await updateMedicine(editingId, payload);
      } else {
        await addMedicine(payload);
      }

      setForm(initialForm);
      setEditingId(null);
      loadMedicines();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save medicine.');
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      batchNo: item.batchNo,
      expiryDate: item.expiryDate ? item.expiryDate.split('T')[0] : '',
      quantity: String(item.quantity),
      reorderLevel: String(item.reorderLevel),
      price: String(item.price),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this medicine?')) return;
    try {
      setError('');
      await deleteMedicine(id);
      loadMedicines();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete medicine.');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  const now = new Date();
  const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const lowStockCount = allMedicines.filter((m) => m.quantity <= m.reorderLevel).length;
  const expiringCount = allMedicines.filter((m) => new Date(m.expiryDate) <= thirtyDaysLater).length;

  const getStatus = (item) => {
    const exp = new Date(item.expiryDate);
    if (exp < now) return { label: 'Expired', cls: 'badge-danger' };
    if (exp <= thirtyDaysLater) return { label: 'Expiring Soon', cls: 'badge-warning' };
    if (item.quantity <= item.reorderLevel) return { label: 'Low Stock', cls: 'badge-warning' };
    return { label: 'In Stock', cls: 'badge-ok' };
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>MedStock</h1>
          <p className="subtitle">Medical Inventory, Expiry & Reorder Tracker</p>
        </div>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Medicines</span>
          <strong className="stat-value">{allMedicines.length}</strong>
        </div>
        <div className="stat-card warning">
          <span className="stat-label">Low Stock</span>
          <strong className="stat-value">{lowStockCount}</strong>
        </div>
        <div className="stat-card danger">
          <span className="stat-label">Expiring (30 Days)</span>
          <strong className="stat-value">{expiringCount}</strong>
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}

      <section className="card">
        <h2>{editingId ? 'Edit Medicine' : 'Add New Medicine'}</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <input
            name="name"
            placeholder="Medicine Name (e.g. Paracetamol 500)"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            name="batchNo"
            placeholder="Batch No (e.g. B101)"
            value={form.batchNo}
            onChange={handleChange}
            required
          />
          <input
            name="expiryDate"
            type="date"
            value={form.expiryDate}
            onChange={handleChange}
            required
          />
          <input
            name="quantity"
            type="number"
            min="0"
            step="1"
            placeholder="Quantity"
            value={form.quantity}
            onChange={handleChange}
            required
          />
          <input
            name="reorderLevel"
            type="number"
            min="0"
            step="1"
            placeholder="Reorder Level"
            value={form.reorderLevel}
            onChange={handleChange}
            required
          />
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="Price (₹)"
            value={form.price}
            onChange={handleChange}
            required
          />
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Medicine' : 'Add Medicine'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="toolbar">
          <input
            className="search-input"
            placeholder="Search by medicine name or batch no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="filter-group">
            {['all', 'low-stock', 'expiring-soon'].map((f) => (
              <button
                key={f}
                type="button"
                className={`btn btn-filter ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? 'All' : f === 'low-stock' ? 'Low Stock' : 'Expiring Soon'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="empty-text">Loading medicines...</p>
        ) : medicines.length === 0 ? (
          <p className="empty-text">No medicines found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Batch</th>
                  <th>Expiry Date</th>
                  <th>Qty</th>
                  <th>Reorder</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map((item) => {
                  const status = getStatus(item);
                  return (
                    <tr key={item._id}>
                      <td><strong>{item.name}</strong></td>
                      <td>{item.batchNo}</td>
                      <td>{new Date(item.expiryDate).toLocaleDateString('en-IN')}</td>
                      <td>{item.quantity}</td>
                      <td>{item.reorderLevel}</td>
                      <td>₹{Number(item.price).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${status.cls}`}>{status.label}</span>
                      </td>
                      <td className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(item._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
