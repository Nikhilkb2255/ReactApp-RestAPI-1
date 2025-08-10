import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import AuthContext from '../context/AuthContext';

function AdminPage() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchStudents = async () => {
    const res = await API.get('/students');
    setStudents(res.data);
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!name || !rollNumber) return alert('All fields required');

    try {
      await API.post('/students', { name, rollNumber });
      setName('');
      setRollNumber('');
      fetchStudents(); // refresh list
    } catch (err) {
      alert('Error adding student');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <div className="page-container">
      <button className="logout-btn" onClick={handleLogout}>Logout</button>
      <div className="content-wrapper">
        <h2>Admin Dashboard</h2>
        
        <form onSubmit={handleAddStudent}>
          <input
            type="text"
            placeholder="Student Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Roll Number"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            required
          />
          <button type="submit">Add Student</button>
        </form>

        <h3>Registered Students</h3>
        <ul>
          {students.map((s) => (
            <li key={s._id}>
              {s.name} (Roll: {s.rollNumber})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default AdminPage;
