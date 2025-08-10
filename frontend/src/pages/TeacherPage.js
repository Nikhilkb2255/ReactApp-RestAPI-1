import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import { saveAs } from 'file-saver';
import AuthContext from '../context/AuthContext';

function TeacherPage() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [marks, setMarks] = useState({
    Math: '',
    Science: '',
    English: '',
    History: '',
    Computer: '',
  });
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Fetch students
  useEffect(() => {
    API.get('/students').then((res) => setStudents(res.data));
  }, []);

  // Fetch marks when student selected
  useEffect(() => {
    if (!selectedStudent) return;
    API.get(`/marks/${selectedStudent._id}`)
      .then((res) => setMarks(res.data))
      .catch(() => {
        setMarks({
          Math: '',
          Science: '',
          English: '',
          History: '',
          Computer: '',
        });
      });
  }, [selectedStudent]);

  const handleMarksChange = (subject, value) => {
    setMarks({ ...marks, [subject]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/marks/${selectedStudent._id}`, marks);
      alert('Marks saved!');
    } catch {
      alert('Failed to save marks');
    }
  };

  const handleDownload = async () => {
    try {
      const res = await API.get(`/marks/${selectedStudent._id}/download`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(blob, `${selectedStudent.name}_marks.xlsx`);
    } catch (err) {
      alert('Failed to download file');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="page-container">
      <button className="logout-btn" onClick={handleLogout}>Logout</button>
      <div className="content-wrapper">
        <h2>Teacher Dashboard</h2>

        <select
          onChange={(e) => {
            const student = students.find((s) => s._id === e.target.value);
            setSelectedStudent(student);
          }}
        >
          <option>Select a student</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} ({s.rollNumber})
            </option>
          ))}
        </select>

        {selectedStudent && (
          <form onSubmit={handleSubmit}>
            <h3>Enter Marks for {selectedStudent.name}</h3>
            <div className="marks-form">
              {Object.keys(marks).map((subject) => (
                <div key={subject}>
                  <label>{subject}:</label>
                  <input
                    type="number"
                    placeholder="Enter marks"
                    min="0"
                    max="100"
                    value={marks[subject]}
                    onChange={(e) => handleMarksChange(subject, parseInt(e.target.value) || '')}
                  />
                </div>
              ))}
            </div>
            <div className="button-group">
              <button type="submit">Save Marks</button>
              <button type="button" onClick={handleDownload}>
                Download Excel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default TeacherPage;
