import { useState } from "react";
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
} from "@fortawesome/free-solid-svg-icons";
function TrackComplaint() {
  const [referenceNumber, setReferenceNumber] = useState("");
  const [complaint, setComplaint] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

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

  return (
    <div className="bg-blue-100 min-h-screen">
      <div className="flex justify-between bg-blue-600 h-24 ">
        <span className="flex items-center gap-3 mt-6 mb-6">
          <FontAwesomeIcon
            icon={faFile}
            className="text-3xl sm:text-4xl text-white"
          />
          <h1 className="text-xl sm:text-2xl md:text-3xl text-white">
            Student complaint System
          </h1>
        </span>
        <Link to="/login">
          <span className="my-8 mx-8 ">
            {/* <button className="bg-white text-center text-blue-400  rounded-xl p-2  hover:bg-blue-400 hover:text-white border-none m-3">
              <FontAwesomeIcon
                icon={faHouse}
                className="text-xl  text-blue-500 hover:text-white"
              />{" "}
              Login
            </button> */}
          </span>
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
            <div className="p-10 border-t border-gray-100 bg-gray-50 rounded-b-md">
              <h3 className="text-2xl font-bold mb-4">Status Details</h3>
              <div className="space-y-2">
                <p><span className="font-semibold text-gray-700">Reference Number:</span> {complaint.id}</p>
                <p><span className="font-semibold text-gray-700">Status:</span> <span className="capitalize px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">{complaint.status}</span></p>
                <p><span className="font-semibold text-gray-700">Subject:</span> {complaint.subject}</p>
              </div>

              {/* Chat Box Section */}
              <div className="mt-8 border-t pt-6">
                <h3 className="text-xl font-bold mb-4">Communication History</h3>
                <div className="bg-white border rounded-lg h-48 overflow-y-auto p-4 mb-4 space-y-2">
                  {messages.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center">No messages yet.</p>
                  ) : (
                    messages.map((msg) => (
                      <div key={msg.id} className={`flex ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${msg.sender === 'student' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}`}>
                          <p className="font-bold text-[10px] uppercase opacity-70">{msg.sender}</p>
                          <p>{msg.message}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="flex-1 bg-gray-100 border-none px-4 py-2 rounded-lg text-sm"
                  />
                  <button 
                    onClick={sendMessage}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TrackComplaint;
