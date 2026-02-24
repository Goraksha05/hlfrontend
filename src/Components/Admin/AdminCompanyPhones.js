// AdminCompanyPhones.js
import React, { useState, useEffect, useCallback } from 'react';

const AdminCompanyPhones = ({ adminId }) => {
  const [numbers, setNumbers] = useState([]);
  const [newNumber, setNewNumber] = useState('');
  const [status, setStatus] = useState('');

  const URL = 'http://localhost:5000/api/admin';
  const token = localStorage.getItem('token');

  const fetchNumbers = useCallback(async () => {
    try {
      const res = await fetch(`${URL}/companyphones`, {
        headers: {
          'Content-Type': 'application/json',
          'auth-token': token
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unauthorized');
      setNumbers(data.companyNumbers || []);
    } catch (err) {
      console.error("Failed to fetch numbers:", err);
      setStatus('Failed to load numbers');
    }
  }, [token]);

  useEffect(() => {
    fetchNumbers();
  }, [fetchNumbers]);

  const updateNumbers = async () => {
    try {
      const res = await fetch(`${URL}/companyphones`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': token
        },
        body: JSON.stringify({ userId: adminId, numbers }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('✅ Updated successfully');
        setNumbers(data.companyphone);
      } else {
        setStatus(data.error);
      }
    } catch {
      setStatus('❌ Update failed');
    }
  };

  const handleAdd = () => {
    const trimmed = newNumber.trim();
    if (trimmed && /^\d{10}$/.test(trimmed) && !numbers.includes(trimmed)) {
      setNumbers([...numbers, trimmed]);
      setNewNumber('');
    } else {
      alert("Enter a valid, unique 10-digit number.");
    }
  };

  const handleRemove = (num) => {
    setNumbers(numbers.filter(n => n !== num));
  };

  return (
    <div className="container mt-4">
      <h4 className="text-white">Manage Company Contact Numbers</h4>
      {status && <div className="alert alert-info my-3">{status}</div>}

      {/* Input + Add Button */}
      <div className="row g-2 mb-3">
        <div className="col-12 col-sm-9">
          <input
            type="text"
            className="form-control"
            placeholder="Add 10-digit contact number"
            value={newNumber}
            onChange={(e) => setNewNumber(e.target.value)}
          />
        </div>
        <div className="col-12 col-sm-3 d-grid">
          <button className="btn btn-success" onClick={handleAdd}>
            Add
          </button>
        </div>
      </div>

      {/* List of Phone Numbers */}
      <ul className="list-group mb-3">
        {numbers.map((num, idx) => (
          <li
            key={idx}
            className="list-group-item d-flex justify-content-between align-items-center bg-dark text-white border-secondary"
          >
            {num}
            <button className="btn btn-sm btn-danger" onClick={() => handleRemove(num)}>
              Remove
            </button>
          </li>
        ))}
      </ul>

      {/* Save Button */}
      <div className="d-grid">
        <button className="btn btn-primary w-25 ms-auto" onClick={updateNumbers}>
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default AdminCompanyPhones;
