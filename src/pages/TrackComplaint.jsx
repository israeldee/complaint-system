import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleInfo,
  faFile,
  faGlobe,
  faHouse,
  faPlus,
  faChevronDown,
  faCheck,
  faSearch,
  faComments,
  faXmark,
  faPaperPlane,
} from "@fortawesome/free-solid-svg-icons";
function TrackComplaint() {
  const [referenceNumber, setReferenceNumber] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const fetchMessages = async (complaintId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/messages/${complaintId}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleTrack = async () => {
    if (!referenceNumber) {
      alert("Please enter a reference ID");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/track/${referenceNumber.trim()}`,
      );

      if (!response.ok) {
        throw new Error("Complaint not found");
      }

      const data = await response.json();

      setComplaint(data);
      fetchMessages(data.id);
    } catch (error) {
      alert("Complaint not found");
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    try {
      const response = await fetch("http://localhost:5000/api/send-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complaint_id: complaint.id,
          sender: "student",
          message: message,
        }),
      });

      if (response.ok) {
        const newMessage = {
          id: Date.now(),
          sender: "student",
          message: message,
        };
        setMessages((prev) => [...prev, newMessage]);
        setMessage("");
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  useEffect(() => {
    let interval;
    if (isChatOpen && complaint) {
      fetchMessages(complaint.id);
      // Poll for new messages every 3 seconds while chat is open
      interval = setInterval(() => fetchMessages(complaint.id), 3000);
    }
    return () => clearInterval(interval);
  }, [isChatOpen, complaint]);

  return (
    <div className="bg-blue-100 min-h-screen relative overflow-hidden">
      {/* Navigation */}
      <div className="flex justify-between bg-blue-600 h-24 items-center px-8">
        <span className="flex items-center gap-3">
          <FontAwesomeIcon
            icon={faFile}
            className="text-4xl text-white"
          />
          <h1 className="text-xl sm:text-2xl md:text-3xl text-white font-semibold">
            Student Complaint System
          </h1>
        </span>
        <Link to="/">
          <button className="bg-white text-blue-600 px-4 py-2 rounded-xl font-bold hover:bg-blue-50 transition-colors">
            <FontAwesomeIcon icon={faHouse} className="mr-2" /> Home
          </button>
        </Link>
      </div>

      <div className="max-w-4xl mx-auto py-16 px-6 sm:px-6 lg:px-8 pt-8">
        <h2 className="text-4xl ">Track Your Complaint</h2>
        <p className="text-gray-500 text-2xl">
          Enter your complaint id to check the status of your complaint
        </p>
        <div className="m-5 rounded-md shadow-md bg-white">
          <div className="bg-blue-300 p-5 rounded-md">
            <span className=" flex">
              <FontAwesomeIcon icon={faSearch} className="text-blue-600 mt-1" />
              <p className="text-blue-600">Search for complaint</p>
            </span>
            <p>Use your complaint id to track your submission</p>
          </div>

          <div className="p-10  gap-32">
            <input
              type="text"
              placeholder="Enter Your complaint Id"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className=" bg-gray-200 shadow-lg border-none px-4 py-2 mt-2 rounded-xl w-full"
            />

            <p className="text-gray-400 m-5 mt-5 ">
              you can find your complaint id in the confirmation email sent
              after submission
            </p>

            <button
              onClick={handleTrack}
              className="w-full rounded-md pb-5 pt-3 bg-blue-700 text-white hover:bg-blue-300 hover:text-black "
            >
              Track Complaint
            </button>
          </div>

          <div></div>

          {complaint && (
            <div className="p-10 border-t border-gray-100 bg-gray-50 rounded-b-md transition-all">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                <div>
                  <h3 className="text-2xl font-bold mb-2">Status Details</h3>
                  <div className="space-y-2">
                    <p><span className="font-semibold text-gray-700">ID:</span> {complaint.id}</p>
                    <p><span className="font-semibold text-gray-700">Status:</span> 
                      <span className={`ml-2 capitalize px-3 py-1 rounded-full text-xs font-bold ${
                        complaint.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        complaint.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      }`}>
                        {complaint.status}
                      </span>
                    </p>
                    <p><span className="font-semibold text-gray-700">Subject:</span> {complaint.subject}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsChatOpen(true)}
                  className="bg-green-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-600 transition-all flex items-center gap-2 shadow-lg"
                >
                  <FontAwesomeIcon icon={faComments} /> Open Chat
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Side Chat Dialogue (Right half screen side-panel) */}
      <div className={`fixed top-0 right-0 h-full w-full sm:w-1/2 md:w-5/12 bg-white shadow-2xl transform transition-transform duration-500 ease-in-out z-50 flex flex-col ${isChatOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 bg-blue-600 text-white flex justify-between items-center shadow-lg">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              <FontAwesomeIcon icon={faComments} /> Support Chat
            </h3>
            <p className="text-xs opacity-70">Complaint #{complaint?.id}</p>
          </div>
          <button onClick={() => setIsChatOpen(false)} className="hover:bg-blue-500 w-10 h-10 flex items-center justify-center rounded-full transition-colors">
            <FontAwesomeIcon icon={faXmark} className="text-xl" />
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto bg-gray-50 flex flex-col gap-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 italic text-center">
              <FontAwesomeIcon icon={faComments} className="text-5xl mb-3 opacity-20" />
              <p>No messages yet. Start a conversation with our support team.</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}>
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
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
            />
            <button 
              onClick={sendMessage}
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

export default TrackComplaint;
