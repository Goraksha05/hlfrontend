// AdminCompanyPhones.js
import React, { useState, useEffect, useCallback } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const AdminCompanyPhones = () => {
  const [numbers, setNumbers] = useState([]);
  const [newNumber, setNewNumber] = useState('');
  const [status, setStatus] = useState('');
  const [editingUserId, setEditingUserId] = useState(null);

  const token = localStorage.getItem('pv_token') || localStorage.getItem('token');

  const fetchNumbers = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/company-phones`, {
        headers: {
          'Content-Type': 'application/json',
          'auth-token': token
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unauthorized');
      setNumbers(data.data || []);
    } catch (err) {
      console.error("Failed to fetch numbers:", err);
      setStatus('Failed to load numbers');
    }
  }, [token]);

  useEffect(() => {
    fetchNumbers();
  }, [fetchNumbers]);

  const updateNumbers = async (userId, updatedNumbers) => {
    try {
      const res = await fetch(`${API_BASE}/admin/company-phones`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': token
        },
        body: JSON.stringify({ userId, numbers: updatedNumbers }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('✅ Updated successfully');
        setEditingUserId(null);
        fetchNumbers();
      } else {
        setStatus(data.error || '❌ Update failed');
      }
    } catch {
      setStatus('❌ Update failed');
    }
  };

  const handleAdd = () => {
    const trimmed = newNumber.trim();
    if (trimmed && /^\d{10}$/.test(trimmed) && !numbers.some(u => u.numbers?.includes(trimmed))) {
      // Adding a standalone number — only valid in edit mode per user row
      alert("Please use the Edit button on a user row to add numbers.");
    } else {
      alert("Enter a valid, unique 10-digit number.");
    }
  };

  const handleRemoveFromUser = (userId, num) => {
    setNumbers(prev =>
      prev.map(u => u.userId === userId
        ? { ...u, numbers: u.numbers.filter(n => n !== num) }
        : u
      )
    );
  };

  const handleAddToUser = (userId) => {
    const trimmed = newNumber.trim();
    if (!trimmed || !/^\d{10}$/.test(trimmed)) {
      alert("Enter a valid 10-digit number.");
      return;
    }
    const user = numbers.find(u => u.userId === userId);
    if (user?.numbers?.includes(trimmed)) {
      alert("This number already exists for this user.");
      return;
    }
    setNumbers(prev =>
      prev.map(u => u.userId === userId
        ? { ...u, numbers: [...(u.numbers || []), trimmed] }
        : u
      )
    );
    setNewNumber('');
  };

  return (
    <div className="container mt-4">
      <h4 className="text-white">Manage Company Contact Numbers</h4>
      {status && <div className="alert alert-info my-3">{status}</div>}

      {numbers.length === 0 && (
        <p style={{ color: '#94a3b8' }}>No company phone records found.</p>
      )}

      {numbers.map((u) => (
        <div key={u.userId} className="mb-4 p-3" style={{ background: '#1e293b', borderRadius: 10, border: '1px solid #334155' }}>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <strong style={{ color: '#fff' }}>{u.name}</strong>
            {editingUserId !== u.userId ? (
              <button className="btn btn-sm btn-outline-light" onClick={() => setEditingUserId(u.userId)}>
                Edit
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-sm btn-success" onClick={() => updateNumbers(u.userId, u.numbers)}>
                  Save
                </button>
                <button className="btn btn-sm btn-secondary" onClick={() => { setEditingUserId(null); fetchNumbers(); }}>
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Phone number list */}
          <ul className="list-group mb-2">
            {(u.numbers || []).map((num, idx) => (
              <li key={idx} className="list-group-item d-flex justify-content-between align-items-center bg-dark text-white border-secondary">
                {num}
                {editingUserId === u.userId && (
                  <button className="btn btn-sm btn-danger" onClick={() => handleRemoveFromUser(u.userId, num)}>
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>

          {/* Add number input (only in edit mode) */}
          {editingUserId === u.userId && (
            <div className="row g-2">
              <div className="col-9">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Add 10-digit number"
                  value={newNumber}
                  onChange={(e) => setNewNumber(e.target.value)}
                />
              </div>
              <div className="col-3 d-grid">
                <button className="btn btn-success" onClick={() => handleAddToUser(u.userId)}>
                  Add
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default AdminCompanyPhones;