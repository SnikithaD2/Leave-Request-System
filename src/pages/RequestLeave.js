import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./styles.css";

function RequestLeave() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    facultyId: "",
    branch: "",
    section: "",
    requestDate: "",
    attendance: "",
    phone: "",
    parentPhone: "",
    reason: "",
  });

  /* ---------- Auth Check ---------- */
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("loggedUser"));

    if (!storedUser) {
      navigate("/auth");
    } else {
      setUser(storedUser);
    }
  }, [navigate]);

  /* ---------- Handle Change ---------- */
  function handleChange(e) {
    setForm({ ...form, [e.target.id]: e.target.value });
  }

  /* ---------- Clear ---------- */
  function clearForm() {
    setForm({
      facultyId: "",
      branch: "",
      section: "",
      requestDate: "",
      attendance: "",
      phone: "",
      parentPhone: "",
      reason: "",
    });
  }

  /* ---------- Submit ---------- */
  async function submitLeave(e) {
    e.preventDefault();

    const payload = {
      name: user.name,
      userId: user.userId,
      email: user.email,
      ...form,
      status: "Pending",
    };

    try {
      const res = await fetch("http://localhost:3030/api/leaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to submit");
        return;
      }

      alert("✅ Leave submitted successfully!");
      navigate("/home");
    } catch (err) {
      console.error(err);
      alert("❌ Server connection error");
    }
  }

  if (!user) return null;

  return (
    <div className="page-wrapper home-view">
      <div className="large-request-container">

        <div className="back-nav" onClick={() => navigate("/home")}>
          <span className="back-arrow">←</span>
          Back to Dashboard
        </div>

        <div className="table-card request-card">

          <h3 className="form-title">Leave Request Form</h3>

          <form className="request-form" onSubmit={submitLeave}>
            <div className="request-grid">

              <div>
                <label>Name</label>
                <input type="text" value={user.name || ""} readOnly />
              </div>

              <div>
                <label>User ID</label>
                <input type="text" value={user.userId || ""} readOnly />
              </div>

              <div>
                <label>Email</label>
                <input type="email" value={user.email || ""} readOnly />
              </div>

              <div>
                <label>Faculty ID</label>
                <input
                  type="text"
                  id="facultyId"
                  value={form.facultyId}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Branch</label>
                <input
                  type="text"
                  id="branch"
                  value={form.branch}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Section</label>
                <input
                  type="text"
                  id="section"
                  value={form.section}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Request Date</label>
                <input
                  type="date"
                  id="requestDate"
                  value={form.requestDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Attendance %</label>
                <input
                  type="number"
                  id="attendance"
                  value={form.attendance}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Parent Phone</label>
                <input
                  type="tel"
                  id="parentPhone"
                  value={form.parentPhone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="full-width">
                <label>Reason</label>
                <textarea
                  id="reason"
                  value={form.reason}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <div className="form-actions-bottom">
              <button
                type="button"
                className="btn-clear"
                onClick={clearForm}
              >
                Clear
              </button>

              <button type="submit" className="btn-post">
                Submit Request
              </button>
            </div>

          </form>

        </div>
      </div>
    </div>
  );
}

export default RequestLeave;
