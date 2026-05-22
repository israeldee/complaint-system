const express = require("express");
const router = express.Router();
const db = require("../database");

// SEND MESSAGE
router.post("/send-message", (req, res) => {

  const { complaint_id, sender, message } = req.body;

  db.run(
    `INSERT INTO messages (complaint_id, sender, message)
     VALUES (?, ?, ?)`,
    [complaint_id, sender, message],
    function (err) {

      if (err) {
        return res.status(500).json({
          error: "Error sending message"
        });
      }

      // Fetch complaint details to get student email and name
      db.get(
        "SELECT email, name, subject FROM complaints WHERE id = ?",
        [complaint_id],
        (err, complaint) => {
          if (err || !complaint) {
            console.log("Notification lookup error:", err);
            return res.json({ message: "Message sent" });
          }

          const { transporter } = require("../server");
          const isAdmin = sender === "admin";

          const mailOptions = {
            from: process.env.EMAIL_USER || "israelobatayo163@gmail.com",
            to: isAdmin 
              ? complaint.email 
              : (process.env.ADMIN_EMAIL || "israelobatayo163@gmail.com"),
            subject: isAdmin 
              ? `New Message regarding: ${complaint.subject}` 
              : `Student Response - Complaint #${complaint_id}`,
            text: isAdmin
              ? `Hello ${complaint.name},\n\nYou have received a new message from the Admin regarding your complaint: "${complaint.subject}".\n\nMessage: "${message}"\n\nPlease check the portal to reply.`
              : `A student has sent a new message regarding complaint ID: ${complaint_id} (${complaint.subject}).\n\nMessage: "${message}"\n\nYou can view and reply in the Admin Dashboard.`,
          };

          transporter.sendMail(mailOptions, (error) => {
            if (error) console.log("Chat email error:", error);
          });

          res.json({
            message: "Message sent"
          });
        }
      );
    }
  );
});

// GET COMPLAINTS WITH CHATS
router.get("/chats", (req, res) => {
  db.all(
    `SELECT DISTINCT c.*, MAX(m.timestamp) as last_message_time FROM complaints c
     INNER JOIN messages m ON c.id = m.complaint_id
     GROUP BY c.id
     ORDER BY last_message_time DESC`,
    [],
    (err, rows) => {
      if (err) {
        console.error("Error loading chats:", err);
        return res.status(500).json({
          error: "Error loading chats"
        });
      }
      res.json(rows);
    }
  );
});

// GET MESSAGES FOR A COMPLAINT
router.get("/messages/:complaint_id", (req, res) => {
  const { complaint_id } = req.params;
  db.all(
    `SELECT * FROM messages
     WHERE complaint_id = ?
     ORDER BY timestamp ASC`,
    [complaint_id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          error: "Error loading messages"
        });
      }
      res.json(rows);
    }
  );
});

module.exports = router;





