const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');

const app = express();

/* ---------------- Middleware ---------------- */
app.use(cors());
app.use(express.json());
app.use(cors({
    origin: "http://localhost:3000", // Update this to match your React port
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));

/* ---------------- MongoDB Connection ---------------- */
mongoose.connect('mongodb://127.0.0.1:27017/leaveSystem')
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch(err => console.error("❌ DB Error:", err));

/* ---------------- Schemas ---------------- */

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    userId: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true }
});

const leaveSchema = new mongoose.Schema({
    name: String,
    userId: String,
    email: String,
    facultyId: String,
    branch: String,
    section: String,
    createdAt: { type: Date, default: Date.now }, // Posted On
    requestDate: { type: Date, required: true },  // Requested For
    attendance: Number,
    phone: String,
    parentPhone: String,
    reason: String,
    status: { type: String, default: "Pending" }
});

/* ---------------- Models ---------------- */

const Student = mongoose.model('Student', userSchema);
const Teacher = mongoose.model('Teacher', userSchema);
const LeaveRequest = mongoose.model('LeaveRequest', leaveSchema);

/* ---------------- Test Route ---------------- */

app.get('/', (req, res) => {
    res.send("🚀 Server running");
});

/* ================= AUTH ROUTES ================= */

/* -------- Signup -------- */

app.post('/api/auth/signup', async (req, res) => {
    const { role, name, userId, email, password } = req.body;

    if (!role || !name || !userId || !email || !password) {
        return res.status(400).json({ error: "All fields required" });
    }

    const Model = role === "Student" ? Student : Teacher;

    try {
        const existing = await Model.findOne({
            $or: [{ email }, { userId }]
        });

        if (existing) {
            return res.status(400).json({
                error: "User already exists"
            });
        }

        // 🔐 hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new Model({
            role,
            name,
            userId,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            success: true,
            message: "Signup successful"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Signup failed" });
    }
});

/* -------- Login -------- */

app.post('/api/auth/login', async (req, res) => {
    const { role, email, password } = req.body;

    if (!role || !email || !password) {
        return res.status(400).json({
            error: "Email and password required"
        });
    }

    const Model = role === "Student" ? Student : Teacher;

    try {
        const user = await Model.findOne({ email });

        if (!user) {
            return res.status(401).json({
                error: "User not found"
            });
        }

        // 🔐 compare hash
        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(401).json({
                error: "Wrong password"
            });
        }

        res.json({
            success: true,
            user
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Login failed" });
    }
});

/* ================= LEAVE ROUTES ================= */

/* Get leaves for one user */

app.get('/api/leaves/:userId', async (req, res) => {
    try {
        const leaves = await LeaveRequest.find({
            userId: req.params.userId
        }).sort({ createdAt: -1 });

        res.json(leaves);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Fetch failed" });
    }
});

/* Create leave */

app.post('/api/leaves', async (req, res) => {
    const { name, userId, reason, requestDate } = req.body;

    if (!name || !userId || !reason || !requestDate) {
        return res.status(400).json({
            error: "Missing required fields"
        });
    }

    try {
        const leave = new LeaveRequest(req.body);
        await leave.save();

        res.status(201).json({
            success: true,
            message: "Leave submitted"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Save failed" });
    }
});

/* Delete leave */

app.delete('/api/leaves/:id', async (req, res) => {
    try {
        const deleted = await LeaveRequest.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                error: "Leave not found"
            });
        }

        res.json({
            success: true,
            message: "Deleted"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Delete failed" });
    }
});

/* Faculty sees only their assigned leaves */
app.get('/api/faculty/leaves/:facultyId', async (req, res) => {

    const { facultyId } = req.params;

    try {
        const leaves = await LeaveRequest.find({ facultyId })
            .sort({ createdAt: -1 });

        res.json(leaves);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Fetch failed" });
    }
});

/* Update leave status */
app.put('/api/faculty/leaves/:id', async (req, res) => {
    const { status } = req.body;

    await LeaveRequest.findByIdAndUpdate(req.params.id, { status });

    res.json({ success: true });
});

/* ---------------- Start Server ---------------- */

app.listen(3030, () => {
    console.log("✅ Server running on http://localhost:3030");
});