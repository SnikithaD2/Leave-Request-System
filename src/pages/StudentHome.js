import React, { useEffect, useState } from "react";
import "./styles.css";
import { useNavigate } from "react-router-dom";

function StudentHome() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [leaves, setLeaves] = useState([]);

  /* Check login on load */
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("loggedUser"));

    if (!storedUser) {
      navigate("/auth");
    } else {
      setUser(storedUser);
      fetchLeaves(storedUser.userId);
    }
  }, [navigate]);

  /* Safe date formatter */
  function formatDate(value) {
    if (!value) return "—";

    const d = new Date(value);
    if (isNaN(d.getTime())) return "Invalid";

    return d.toLocaleDateString("en-IN");
  }

  /* Fetch leave data */
  async function fetchLeaves(userId) {
    try {
      const res = await fetch(
        `http://localhost:3030/api/leaves/${userId}`
      );
      const data = await res.json();
      setLeaves(data);
    } catch (err) {
      console.error(err);
      setLeaves([]);
    }
  }

  /* Logout */
  function logout() {
    localStorage.removeItem("loggedUser");
    navigate("/auth");
  }

  /* Cancel leave */
  async function cancelLeave(id) {
    const confirmCancel = window.confirm("Cancel this request?");
    if (!confirmCancel) return;

    try {
      await fetch(`http://localhost:3030/api/leaves/${id}`, {
        method: "DELETE",
      });

      fetchLeaves(user.userId);
    } catch (err) {
      alert("Cancel failed");
      console.error(err);
    }
  }

  return (
    <div>
      <div className="video-header">
        <video autoPlay muted loop playsInline>
          <source src="/walking.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="page-wrapper" style={{ minHeight: "130vh" }}>
        <div className="dashboard">

          <div className="top-bar">
            <h2>Leave Dashboard</h2>
            <div>
              <span>
                {user ? `Welcome, ${user.name}` : ""}
              </span>
              <button onClick={logout} className="logout-btn">
                Logout
              </button>
            </div>
          </div>

          <div className="actions">
            <a href="/request" className="new-request-btn">
              + New Leave Request
            </a>
          </div>

          <div className="table-container">
            <table id="leavesTable">
              <thead>
                <tr>
                  <th>Posted On</th>
                  <th>Request For</th>
                  <th>Reason</th>
                  <th>Branch / Section</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan="6">No leave requests found</td>
                  </tr>
                ) : (
                  leaves.map((item) => (
                    <tr key={item._id}>
                      <td>{formatDate(item.createdAt)}</td>
                      <td>{formatDate(item.requestDate)}</td>
                      <td>{item.reason}</td>
                      <td>{item.branch} - {item.section}</td>
                      <td className={`status-${item.status.toLowerCase()}`}>
                        {item.status}
                      </td>
                      <td>
                        <button
                          onClick={() => cancelLeave(item._id)}
                          className="cancel-btn"
                        >
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>

        </div>
      </div>
    </div>
  );
}

export default StudentHome;
