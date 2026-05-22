import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, useNavigate } from "react-router-dom";
import {
  faCircleInfo,
  faFile,
  faGlobe,
  faHouse,
  faPlus,
  faChevronDown,
  faCheck,
} from "@fortawesome/free-solid-svg-icons";
export default function Complaints() {
  const navigate = useNavigate();
  const categories = [
    "Academic",
    "Facilities",
    "Harassment",
    "Discrimination",
    "Safety",
    "Administration",
    "Other",
  ];
  const priority = ["low", "medium", "high"];
  // selected values for each dropdown
  const [categorySelected, setCategorySelected] = useState("Other");
  const [prioritySelected, setPrioritySelected] = useState("low");

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [priorityOpen, setPriorityOpen] = useState(false);

  const [name, setName] = useState("");
  const [matricNumber, setMatricNumber] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async () => {
    console.log("Submitting complaint...");

    const complaint = {
      name: name,
      matric: matricNumber,
      email: email,
      category: categorySelected,
      priority: prioritySelected,
      subject: subject,
      description: description,
    };

    console.log("Sending:", complaint);

    try {
      const res = await fetch("http://localhost:5000/complaints", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(complaint),
      });

      const data = await res.text();

      console.log("Server response:", data);
      // Reset form
      setName("");
      setMatricNumber("");
      setEmail("");
      setSubject("");
      setDescription("");

      alert("Complaint submitted successfully!");
    } catch (error) {
      console.log("Error:", error);
    }
  };

  return (
    <div className="bg-blue-100 min-h-screen">
      {/* navigation bar */}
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
            <button className="bg-white text-center text-blue-400  rounded-xl p-2  hover:bg-blue-400 hover:text-white border-none m-3">
              <FontAwesomeIcon
                icon={faHouse}
                className="text-xl  text-blue-500 hover:text-white"
              />{" "}
              Login
            </button>
          </span>
        </Link>
      </div>
      {/* navigation bar ending */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <h1 className="text-2xl font-semibold text-gray-800">
          Submit a Complaint
        </h1>
        <p className="text-gray-600 mt-2">
          Fill out the form below to submit your complaint. All fields are
          required.
        </p>
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3 ">
          <FontAwesomeIcon icon={faCircleInfo} className="text-blue-600 mt-1" />
          <div>
            <h3 className="text-blue-800 font-medium">
              Confidential and Secure
            </h3>
            <p className="text-blue-700 text-sm">
              Your complaint will be handled with strict confidentiality. You
              will receive updates via email.
            </p>
          </div>
        </div>

        <div className="bg-pink-50 mt-5 p-5">
          <span>
            <h3 className="text-lg font-semibold text-purple-700">
              Complaint Details
            </h3>
            <p className="text-purple-500 text-sm mt-1">
              Please provide detailed information about your complaint.
            </p>
          </span>
        </div>

        <div className="bg-white p-6 ">
          <h2 className="text-3xl m-5">Student Information</h2>
          <div className="flex flex-col md:flex-row gap-6 m-5">
            <div>
              <h3 className="text-xl">Full Name</h3>
                  {/* <input type="text" placeholder='Enter Your Name...' className='bg-gray-300 border-none px-4 py-2 mt-2 rounded-xl'/> */}
              <input
                type="text"
                placeholder="Enter Your Name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-gray-200 shadow-lg border-none px-4 py-2 mt-2 rounded-xl w-full"
              />
            </div>

            <div>
              <h3 className="text-xl">Matric Number</h3>
              {/* <input type="text" placeholder='Enter Matric Number' className='bg-gray-300 border-none px-4 py-2 mt-2 rounded-xl'/> */}
              <input
                type="text"
                placeholder="Enter Matric Number..."
                value={matricNumber}
                onChange={(e) => setMatricNumber(e.target.value)}
                className="bg-gray-300 border-none px-4 py-2 mt-2 rounded-xl"
              />
            </div>
          </div>

          <div className="m-5">
            <h3 className="text-xl">Email Address</h3>
            {/* <input type="email" placeholder='Enter Email Address' className='w-full mt-2 px-4 py-2 bg-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-gray-500'/> */}
            <input
              type="email"
              placeholder="Enter Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-2 px-4 py-2 bg-gray-100 rounded-lg"
            />
          </div>

          <div className="m-5">
            <h3 className="text-3xl">Complaint Information</h3>
          </div>

          <div className="flex flex-col md:flex-row gap-6 m-5">
            {/* <div>
            <h3 className='text-xl'>Category</h3>
            <input type="text" placeholder='Enter Category' className='bg-gray-300 border-none px-4 py-2 mt-2 rounded-xl'/>
          </div> */}

            {/* <div>
            <h3 className='text-xl'>Matric Number</h3>
            <input type="text" placeholder='Enter Matric Number' className='bg-gray-300 border-none px-4 py-2 mt-2 rounded-xl'/>
          </div> */}
          </div>

          <div className="flex gap-5 m-5">
            <div className="relative w-full max-w-md">
              {/* Label */}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>

              {/* Select Button */}
              <div
                onClick={() => setCategoryOpen(!categoryOpen)}
                className="w-full bg-gray-100 px-4 py-3 rounded-lg flex justify-between items-center cursor-pointer border border-gray-200"
              >
                <span className="text-gray-700">{categorySelected}</span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`text-gray-500 transition-transform duration-200 ${
                    categoryOpen ? "rotate-180" : ""
                  }`}
                />
              </div>

              {/* Dropdown Menu */}
              {categoryOpen && (
                <div className="absolute z-10 mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                  {categories.map((item) => (
                    <div
                      key={item}
                      onClick={() => {
                        setCategorySelected(item);
                        setCategoryOpen(false);
                      }}
                      className={`px-4 py-3 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition
                ${categorySelected === item ? "bg-gray-100 font-medium" : ""}`}
                    >
                      <span>{item}</span>

                      {categorySelected === item && (
                        <FontAwesomeIcon
                          icon={faCheck}
                          className="text-gray-600"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative w-full max-w-md">
              {/* Label */}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                priority level
              </label>

              {/* Select Button */}
              <div
                onClick={() => setPriorityOpen(!priorityOpen)}
                className="w-full bg-gray-100 px-4 py-3 rounded-lg flex justify-between items-center cursor-pointer border border-gray-200"
              >
                <span className="text-gray-700">{prioritySelected}</span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`text-gray-500 transition-transform duration-200 ${
                    priorityOpen ? "rotate-180" : ""
                  }`}
                />
              </div>

              {/* Dropdown Menu */}
              {priorityOpen && (
                <div className="absolute z-10 mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                  {priority.map((item) => (
                    <div
                      key={item}
                      onClick={() => {
                        setPrioritySelected(item);
                        setPriorityOpen(false);
                      }}
                      className={`px-4 py-3 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition
                ${prioritySelected === item ? "bg-gray-100 font-medium" : ""}`}
                    >
                      <span>{item}</span>

                      {prioritySelected === item && (
                        <FontAwesomeIcon
                          icon={faCheck}
                          className="text-gray-600"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* <div className="m-5">
            <h3 className='text-xl'>Subject</h3>
            <input type="text" placeholder='Brief summary of your complaint' className='w-full mt-2 px-4 py-2 bg-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-gray-500'/>
          </div> */}
          <div className="m-5">
            <h3 className="text-xl">Subject</h3>
            <input
              type="text"
              placeholder="Brief summary of your complaint"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full mt-2 px-4 py-2 bg-gray-100 rounded-lg"
            />
          </div>

          {/* <div className="m-5">
            <h3 className='text-xl'>Detailed Description </h3>
            <textarea placeholder='Please provide as much details as possible about you complaints, including, dates, time, location and any other relevant information...' className='w-full  mt-2 px-4 py-2 bg-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-gray-500'/>
          </div> */}

          <div className="m-5">
            <h3 className="text-xl">Detailed Description</h3>
            <textarea
              placeholder="Please provide details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full mt-2 px-4 py-2 bg-gray-100 rounded-lg"
            />
          </div>

          <div className="gap-16 m-5 flex">
            {/* <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full md:w-80">
              Submit complaint
            </button> */}
            <button
              type="button"
              onClick={handleSubmit}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full md:w-80"
            >
              Submit complaint
            </button>
            {/* <button className="bg-white hover:bg-blue-700 hover:text-white text-black font-bold py-2 px-4 rounded w-full md:w-80 border">
              Track complaint
            </button> */}
            <button
              type="button"
              onClick={() => navigate("/track")}
              className="bg-white hover:bg-blue-700 hover:text-white text-black font-bold py-2 px-4 rounded w-full md:w-80 border"
            >
              Track Complaint
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
