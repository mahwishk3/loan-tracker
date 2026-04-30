import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Loans = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    lenderName: '',
    loanAmount: '',
    interestRate: '',
    tenureMonths: '',
    emiAmount: '',
    remainingAmount: '',
    remainingTenure: '',
    latePayments: '0'
  });
  const [error, setError] = useState('');
  // eslint-disable-next-line
useEffect(() => {
  if (!user) {
    navigate('/login');
    return;
  }
  fetchLoans();
}, [user, navigate]);  // ← Added 'navigate'

  const fetchLoans = async () => {
    try {
      const response = await api.get('/loans');
      setLoans(response.data);
    } catch (err) {
      console.error('Error fetching loans:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const loanData = {
        lenderName: formData.lenderName,
        loanAmount: parseFloat(formData.loanAmount),
        interestRate: parseFloat(formData.interestRate),
        tenureMonths: parseInt(formData.tenureMonths),
        emiAmount: parseFloat(formData.emiAmount),
        remainingAmount: parseFloat(formData.remainingAmount) || parseFloat(formData.loanAmount),
        remainingTenure: parseInt(formData.remainingTenure) || parseInt(formData.tenureMonths),
        latePayments: parseInt(formData.latePayments) || 0
      };
      
      console.log('Sending loan data:', loanData);
      const response = await api.post('/loans', loanData);
      console.log('Response:', response.data);
      
      setShowForm(false);
      setFormData({
        lenderName: '',
        loanAmount: '',
        interestRate: '',
        tenureMonths: '',
        emiAmount: '',
        remainingAmount: '',
        remainingTenure: '',
        latePayments: '0'
      });
      fetchLoans();
    } catch (err) {
      console.error('Error details:', err.response?.data);
      setError(err.response?.data?.message || err.response?.data?.error || 'Error creating loan');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this loan?')) {
      try {
        await api.delete(`/loans/${id}`);
        fetchLoans();
      } catch (err) {
        console.error('Error deleting loan:', err);
      }
    }
  };

  if (!user) return null;

  return (
    <div style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1rem' }}>
      <h1>My Loans</h1>
      
      <button 
        onClick={() => setShowForm(!showForm)} 
        style={{
          background: '#48bb78',
          color: 'white',
          border: 'none',
          padding: '10px 20px',
          borderRadius: '5px',
          cursor: 'pointer',
          marginBottom: '1rem'
        }}
      >
        {showForm ? 'Cancel' : '+ Add New Loan'}
      </button>

      {error && (
        <div style={{
          background: '#fed7d7',
          color: '#c53030',
          padding: '10px',
          borderRadius: '5px',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      {showForm && (
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '10px',
          marginBottom: '2rem',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3>Add New Loan</h3>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Lender Name"
              value={formData.lenderName}
              onChange={(e) => setFormData({...formData, lenderName: e.target.value})}
              required
              style={{ width: '100%', padding: '10px', marginBottom: '1rem', border: '1px solid #ddd', borderRadius: '5px' }}
            />
            <input
              type="number"
              placeholder="Loan Amount"
              value={formData.loanAmount}
              onChange={(e) => setFormData({...formData, loanAmount: e.target.value})}
              required
              style={{ width: '100%', padding: '10px', marginBottom: '1rem', border: '1px solid #ddd', borderRadius: '5px' }}
            />
            <input
              type="number"
              step="0.1"
              placeholder="Interest Rate (%)"
              value={formData.interestRate}
              onChange={(e) => setFormData({...formData, interestRate: e.target.value})}
              required
              style={{ width: '100%', padding: '10px', marginBottom: '1rem', border: '1px solid #ddd', borderRadius: '5px' }}
            />
            <input
              type="number"
              placeholder="Tenure (months)"
              value={formData.tenureMonths}
              onChange={(e) => setFormData({...formData, tenureMonths: e.target.value})}
              required
              style={{ width: '100%', padding: '10px', marginBottom: '1rem', border: '1px solid #ddd', borderRadius: '5px' }}
            />
            <input
              type="number"
              placeholder="EMI Amount"
              value={formData.emiAmount}
              onChange={(e) => setFormData({...formData, emiAmount: e.target.value})}
              required
              style={{ width: '100%', padding: '10px', marginBottom: '1rem', border: '1px solid #ddd', borderRadius: '5px' }}
            />
            <input
              type="number"
              placeholder="Late Payments"
              value={formData.latePayments}
              onChange={(e) => setFormData({...formData, latePayments: e.target.value})}
              style={{ width: '100%', padding: '10px', marginBottom: '1rem', border: '1px solid #ddd', borderRadius: '5px' }}
            />
            <button 
              type="submit"
              style={{
                background: '#667eea',
                color: 'white',
                border: 'none',
                padding: '12px',
                borderRadius: '5px',
                cursor: 'pointer',
                width: '100%'
              }}
            >
              Save Loan
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gap: '1rem' }}>
        {loans.map((loan) => (
          <div key={loan._id} style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '10px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>{loan.lenderName}</h3>
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                background: loan.riskLevel === 'LOW' ? '#48bb78' : 
                           loan.riskLevel === 'MEDIUM' ? '#ecc94b' :
                           loan.riskLevel === 'HIGH' ? '#ed8936' : '#f56565',
                color: 'white'
              }}>{loan.riskLevel}</span>
            </div>
            <div>
              <p>Amount: ₹{loan.loanAmount?.toLocaleString()}</p>
              <p>Interest: {loan.interestRate}% | EMI: ₹{loan.emiAmount?.toLocaleString()}</p>
              <p>Remaining: {loan.remainingTenure} months | Late: {loan.latePayments}</p>
              <p style={{
                background: '#f7fafc',
                padding: '8px',
                borderRadius: '5px',
                marginTop: '10px',
                fontSize: '0.9rem'
              }}>📋 {loan.classificationReason}</p>
            </div>
            <button 
              onClick={() => handleDelete(loan._id)}
              style={{
                background: '#f56565',
                color: 'white',
                border: 'none',
                padding: '5px 15px',
                borderRadius: '5px',
                cursor: 'pointer',
                marginTop: '10px'
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Loans;