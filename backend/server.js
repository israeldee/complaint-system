require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const db = require("./database");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Safety check for environment variables
if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
  console.warn("WARNING: EMAIL_USER or EMAIL_PASS not found in environment variables. Email notifications will fail.");
}

// Move transporter definition before it's us ed
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // Use STARTTLS (true for port 465, false for 587)
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Export transporter and db so they can be used in your route files
module.exports = { transporter, db };

const adminRoute = require("./routes/admin");

app.use("/api", adminRoute);

// Verify connection configuration on startup
transporter.verify((error, success) => {
  if (error) {
    console.log("Transporter error:", error);
  } else {
    console.log("Server is ready to send emails");
  }
});

app.post("/complaints", (req, res) => {
  const { name, matric, email, category, priority, subject, description, isAnonymous } = req.body;

  const storedName = isAnonymous ? "Anonymous" : name || "Anonymous";
  const storedMatric = isAnonymous ? "" : matric || "";
  const storedEmail = isAnonymous ? "" : email || "";
  const anonymousFlag = isAnonymous ? 1 : 0;

  db.run(
    `INSERT INTO complaints 
    (name, matric, email, category, priority, subject, description, status, isAnonymous) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [storedName, storedMatric, storedEmail, category, priority, subject, description, "pending", anonymousFlag],
    function (err) {
      if (err) {
        console.log("Database error:", err);
        return res.status(500).send("Error saving complaint");
      }

      console.log("Complaint saved:", this.lastID);

      if (storedEmail && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: storedEmail,
          subject: "Complaint Received",
          text: `Hello ${storedName},

Your complaint has been successfully received.

Reference ID: ${this.lastID}

We are currently reviewing your complaint and will get back to you soon.

Thank you.`,
        };

        transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            console.log("Email error:", error);
          } else {
            console.log("Email sent:", info.response);
          }
        });
      }

      res.send("Complaint submitted successfully");
    },
  );
});
/* ---------- ROUTE 2 ---------- */
app.get("/complaints", (req, res) => {
  db.all(`SELECT * FROM complaints`, [], (err, rows) => {
    if (err) {
      return res.send(err);
    }
    res.json(rows);
  });
});

/* ---------- TRACK COMPLAINT ---------- */
app.get("/track/:id", (req, res) => {
  const { id } = req.params;
  db.get(`SELECT * FROM complaints WHERE id = ?`, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }
    if (!row) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    res.json(row);
  });
});

/* ---------- UPDATE COMPLAINT STATUS ---------- */
app.put("/complaints/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Status is required" });
  }

  db.run(
    `UPDATE complaints SET status = ? WHERE id = ?`,
    [status, id],
    function (err) {
      if (err) {
        console.log("Database error:", err);
        return res
          .status(500)
          .json({ error: "Error updating complaint status" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Complaint not found" });
      }

      console.log(`Complaint ${id} status updated to: ${status}`);
      res.json({ message: "Complaint status updated successfully" });

      // Optional: Send email notification when status changes
      db.get(
        `SELECT email, name FROM complaints WHERE id = ?`,
        [id],
        (err, row) => {
          if (row && row.email) {
            const mailOptions = {
              from: process.env.EMAIL_USER,
              to: row.email,
              subject: `Complaint Status Updated: ${status}`,
              text: `Hello ${row.name},\n\nThe status of your complaint (ID: ${id}) has been updated to: ${status}.\n\nYou can track it on our website.\n\nThank you.`,
            };
            if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
              transporter.sendMail(mailOptions, (error, info) => {
                if (error) console.log("Email error:", error);
              });
            }
          }
        },
      );
    },
  );
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});

const chatRoute = require("./routes/chat");

app.use("/api", chatRoute);