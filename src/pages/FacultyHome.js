import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./styles.css";

function FacultyHome() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  /* ---------- Auth Check ---------- */
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("loggedUser"));

    if (!storedUser || storedUser.role !== "Teacher") {
      alert("Faculty only");
      navigate("/auth");
    } else {
      setUser(storedUser);
      loadLeaves(storedUser.userId);
    }
  }, [navigate]);

  /* ---------- Load Leaves ---------- */
  async function loadLeaves(id) {
    try {
      const res = await fetch(
        `http://localhost:3030/api/faculty/leaves/${id}`
      );
      const data = await res.json();
      setLeaves(data);
    } catch (err) {
      console.error(err);
    }
  }

  /* ---------- Review ---------- */
  function review(l) {
    setSelected(l);
    setModalOpen(true);
  }

  /* ---------- Update Status ---------- */
  async function updateStatus(status) {
    if (!selected) return;

    await fetch(
      `http://localhost:3030/api/faculty/leaves/${selected._id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );

    setModalOpen(false);
    loadLeaves(user.userId);
  }

  /* ---------- Logout ---------- */
  function logout() {
    localStorage.removeItem("loggedUser");
    navigate("/auth");
  }

  return (
    <div className="faculty-dashboard">

      <div className="faculty-header">
        <h2>Faculty Dashboard</h2>
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>

      <table className="faculty-table">
        <thead>
          <tr>
            <th>Posted On</th>
            <th>Request For</th>
            <th>Student Roll</th>
            <th>Phone</th>
            <th>Parent Phone</th>
            <th>Branch / Section</th>
            <th>Status</th>
            <th>Review</th>
          </tr>
        </thead>

        <tbody>
          {leaves.map((l) => (
            <tr key={l._id}>
              <td>{new Date(l.createdAt).toLocaleDateString()}</td>
              <td>{new Date(l.requestDate).toLocaleDateString()}</td>
              <td>{l.userId}</td>
              <td>{l.phone}</td>
              <td>{l.parentPhone}</td>
              <td>{l.branch}-{l.section}</td>
              <td className={`status-${l.status.toLowerCase()}`}>
                {l.status}
              </td>
              <td>
                <button
                  className="review-btn"
                  onClick={() => review(l)}
                >
                  Review
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ================= MODAL ================= */}

      {modalOpen && selected && (
        <div className="modal" style={{ display: "flex" }}>
          <div className="modal-content">

            <h3>Request Review</h3>

            <div className="modal-body">
              <p><b>Name:</b> {selected.name}</p>
              <p><b>Roll:</b> {selected.userId}</p>
              <p><b>Attendance:</b> {selected.attendance}</p>
              <p><b>Reason:</b> {selected.reason}</p>
              <p><b>Status:</b> {selected.status}</p>
            </div>

            <div className="modal-actions">
              <button
                className="approve-btn"
                onClick={() => updateStatus("Approved")}
              >
                Approve
              </button>

              <button
                className="reject-btn"
                onClick={() => updateStatus("Rejected")}
              >
                Reject
              </button>

              <button
                className="close-btn"
                onClick={() => setModalOpen(false)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default FacultyHome;
