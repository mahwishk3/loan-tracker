import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState([]);
  const [highRiskLoans, setHighRiskLoans] = useState([]);
   // eslint-disable-next-line
  useEffect(() => {
  if (!user) {
    navigate('/login');
    return;
  }
  fetchData();
}, [user, navigate]);  // ← Added 'navigate'

  const fetchData = async () => {
    try {
      const [summaryRes, riskRes] = await Promise.all([
        api.get('/loans/summary'),
        api.get('/loans/high-risk')
      ]);
      setSummary(summaryRes.data);
      setHighRiskLoans(riskRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  if (!user) return null;

  return (
    <div className="dashboard-container">
      <h1>Dashboard</h1>
      <div className="welcome-card">
        <h2>Welcome, {user.name}!</h2>
        <p>Monthly Income: ₹{user.monthlyIncome?.toLocaleString() || 0}</p>
      </div>

      <div className="stats-section">
        <h3>Loan Summary by Risk Level</h3>
        <div className="summary-cards">
          {summary.map((item) => (
            <div key={item._id} className={`risk-card ${item._id.toLowerCase()}`}>
              <h4>{item._id} RISK</h4>
              <p>Loans: {item.count}</p>
              <p>Total: ₹{item.totalAmount?.toLocaleString()}</p>
              <p>Avg Rate: {item.avgInterestRate?.toFixed(1)}%</p>
            </div>
          ))}
        </div>
      </div>

      {highRiskLoans.length > 0 && (
        <div className="high-risk-section">
          <h3>⚠️ High Risk Loans Alert</h3>
          {highRiskLoans.map((loan) => (
            <div key={loan._id} className="alert-card">
              <p><strong>{loan.lenderName}</strong> - ₹{loan.loanAmount.toLocaleString()}</p>
              <p>Risk: {loan.riskLevel} | Reason: {loan.classificationReason}</p>
            </div>
          ))}
        </div>
      )}

      <button onClick={() => { logout(); navigate('/login'); }} className="logout-btn">
        Logout
      </button>
    </div>
  );
};

export default Dashboard;