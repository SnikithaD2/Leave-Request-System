import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./styles.css";

function Auth() {
  const navigate = useNavigate();

  const [role, setRole] = useState("Student");
  const [isLogin, setIsLogin] = useState(true);

  const [form, setForm] = useState({
    name: "",
    id: "",
    email: "",
    password: "",
  });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function switchRole(r) {
    setRole(r);
  }

  function toggleAuthMode(mode) {
    setIsLogin(mode);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const url = isLogin
      ? "/api/auth/login"
      : "/api/auth/signup";

    const payload = {
      role,
      name: form.name,
      userId: form.id,
      email: form.email,
      password: form.password,
    };

    try {
      const res = await fetch(`http://localhost:3030${url}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Auth failed");
        return;
      }

      if (!isLogin) {
        alert("Signup success! Now login.");
        setIsLogin(true);
        return;
      }

      localStorage.setItem("loggedUser", JSON.stringify(data.user));

      if (role === "Teacher") {
        navigate("/faculty");
      } else {
        navigate("/home");
      }

    } catch (err) {
      alert("Cannot connect to backend.");
      console.error(err);
    }
  }

  return (
    <div className="page-wrapper">
      <div className="login-container">

        {/* Tabs */}
        <div className="tab-nav">
          <button
            className={`tab-link ${role === "Student" ? "active" : ""}`}
            onClick={() => switchRole("Student")}
          >
            Student
          </button>

          <button
            className={`tab-link ${role === "Teacher" ? "active" : ""}`}
            onClick={() => switchRole("Teacher")}
          >
            Faculty
          </button>
        </div>

        <div className={`flip-container ${role === "Teacher" ? "is-teacher" : ""}`}>

          <div className="card-side">
            <form className="form-content" onSubmit={handleSubmit}>

              <h3 className="form-title">
                {role} {isLogin ? "Login" : "Sign Up"}
              </h3>

              <div className="scroll-area">

                {!isLogin && (
                  <>
                    <div className="input-group">
                      <label>Name</label>
                      <input
                        type="text"
                        name="name"
                        onChange={handleChange}
                      />
                    </div>

                    <div className="input-group">
                      <label>{role === "Teacher" ? "Faculty ID" : "Roll Number"}</label>
                      <input
                        type="text"
                        name="id"
                        onChange={handleChange}
                      />
                    </div>
                  </>
                )}

                <div className="input-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    onChange={handleChange}
                  />
                </div>

                <div className="input-group">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    onChange={handleChange}
                  />
                </div>

              </div>

              <div className="action-area">
                <button type="submit" className="login-btn">
                  {isLogin ? "Login" : "Sign Up"}
                </button>

                <p className="footer-text">
                  {isLogin ? "Create Account? " : "Already have an account? "}
                  <span
                    className="signin-link"
                    onClick={() => toggleAuthMode(!isLogin)}
                  >
                    {isLogin ? "Sign In" : "Login"}
                  </span>
                </p>
              </div>

            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Auth;
