import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFile, faHouse, faMagnifyingGlass, faComments, faXmark, faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";

export default function Track() {
  const [trackId, setTrackId] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const handleTrack = async () => {
    if (!trackId) return;
    try {
      const res = await fetch(`http://localhost:5000/complaints/${trackId}`);
      if (res.ok) {
        const data = await res.json();
        setComplaint(data);
        setError("");
      } else {
        setComplaint(null);
        setError("Complaint not found. Please check your Track ID.");
      }
    } catch (err) {
      setError("Could not connect to the server.");
    }
  };

  const fetchMessages = async () => {
    if (!trackId) return;
    try {
      const res = await fetch(`http://localhost:5000/api/messages/${trackId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      const res = await fetch("http://localhost:5000/api/send-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complaint_id: trackId,
          sender: "student",
          message: newMessage,
        }),
      });
      if (res.ok) {
        setNewMessage("");
        fetchMessages();
      }
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  useEffect(() => {
    let interval;
    if (isChatOpen) {
      fetchMessages();
      // Poll for new messages every 3 seconds
      interval = setInterval(fetchMessages, 3000);
    }
    return () => clearInterval(interval);
  }, [isChatOpen]);

  return (
    <div className="bg-blue-100 min-h-screen relative overflow-hidden font-sans">
      {/* Navigation */}
      <div className="flex justify-between bg-blue-600 h-24 items-center px-8">
        <span className="flex items-center gap-3">
          <FontAwesomeIcon icon={faFile} className="text-4xl text-white" />
          <h1 className="text-xl sm:text-2xl md:text-3xl text-white font-semibold">Student Complaint System</h1>
        </span>
        <Link to="/">
          <button className="bg-white text-blue-600 px-4 py-2 rounded-xl font-bold hover:bg-blue-50 transition-colors">
            <FontAwesomeIcon icon={faHouse} className="mr-2" /> Home
          </button>
        </Link>
      </div>

      <div className="max-w-2xl mx-auto mt-12 px-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-blue-50">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Track Your Complaint</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Enter Track ID (e.g., 1)"
              value={trackId}
              onChange={(e) => setTrackId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
              className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2 focus:border-blue-500 outline-none transition-all"
            />
            <button 
              onClick={handleTrack}
              className="bg-blue-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-blue-700 shadow-md transition-all active:scale-95"
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} className="mr-2" /> Track
            </button>
          </div>

          {error && <p className="text-red-500 mt-4 font-semibold text-center">{error}</p>}

          {complaint && (
            <div className="mt-8 border-t pt-6 transition-all duration-500">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{complaint.subject}</h3>
                  <p className="text-gray-500 mt-1">Status: 
                    <span className={`ml-2 px-3 py-1 rounded-full text-xs font-bold capitalize ${
                      complaint.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      complaint.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {complaint.status}
                    </span>
                  </p>
                </div>
                <button 
                  onClick={() => setIsChatOpen(true)}
                  className="bg-green-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-600 transition-all flex items-center gap-2 shadow-lg hover:shadow-green-200"
                >
                  <FontAwesomeIcon icon={faComments} /> Open Chat
                </button>
              </div>
              <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                <p className="text-[10px] text-gray-400 mb-2 uppercase font-black tracking-widest">Description</p>
                <p className="text-gray-700 leading-relaxed text-sm">{complaint.description}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Side Chat Dialogue (Right half screen) */}
      <div className={`fixed top-0 right-0 h-full w-full sm:w-1/2 md:w-5/12 bg-white shadow-2xl transform transition-transform duration-500 ease-in-out z-50 flex flex-col ${isChatOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 bg-blue-600 text-white flex justify-between items-center shadow-lg">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              <FontAwesomeIcon icon={faComments} /> Support Chat
            </h3>
            <p className="text-xs opacity-70">Complaint #{trackId}</p>
          </div>
          <button onClick={() => setIsChatOpen(false)} className="hover:bg-blue-500 w-10 h-10 flex items-center justify-center rounded-full transition-colors">
            <FontAwesomeIcon icon={faXmark} className="text-xl" />
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto bg-gray-50 flex flex-col gap-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 italic">
              <FontAwesomeIcon icon={faComments} className="text-5xl mb-3 opacity-20" />
              <p>Start a conversation with our support team.</p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${msg.sender === 'student' ? 'bg-blue-600 text-white' : 'bg-white text-gray-800 border'}`}>
                  <p className="font-bold text-[9px] uppercase opacity-70 mb-1">{msg.sender === 'student' ? 'You' : 'Admin'}</p>
                  <p className="text-sm">{msg.message}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 border-t bg-white">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
            />
            <button 
              onClick={handleSendMessage}
              className="bg-blue-600 text-white w-12 h-12 rounded-xl hover:bg-blue-700 transition-all flex items-center justify-center shadow-md active:scale-90"
            >
              <FontAwesomeIcon icon={faPaperPlane} />
            </button>
          </div>
        </div>
      </div>

      {/* Backdrop Overlay */}
      {isChatOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 transition-opacity"
          onClick={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
}