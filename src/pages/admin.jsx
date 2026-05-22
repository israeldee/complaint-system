import { useState, useEffect, useMemo } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation, faChevronDown, faCheck, faWaveSquare, faUser, faFile, faArrowTrendUp, faClock, faCircleCheck, faPlus, faComments } from '@fortawesome/free-solid-svg-icons';

// Navigation Item Component
function NavigationItem({ icon, label, active, onClick, sidebarOpen }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
        active
          ? 'bg-blue-600 text-white'
          : 'text-blue-100 hover:bg-blue-600'
      }`}
      title={!sidebarOpen ? label : ''}
    >
      <FontAwesomeIcon icon={icon} className="text-lg flex-shrink-0" />
      {sidebarOpen && <span className="text-sm font-medium">{label}</span>}
    </button>
  );
}

export default function Admin() {
  const [complaints, setComplaints] = useState([]);
  
  // Calculate dynamic stats
  const stats = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter(c => c.status === 'pending').length;
    const inProgress = complaints.filter(c => c.status === 'in-progress').length;
    const resolved = complaints.filter(c => c.status === 'resolved').length;
    const highPriority = complaints.filter(c => c.priority?.toLowerCase() === 'high').length;
    const students = new Set(complaints.map(c => c.matric)).size;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    return { total, pending, inProgress, resolved, highPriority, students, rate };
  }, [complaints]);

  const statusFilters = [
    "all",
    "pending",
    "in-progress",
    "resolved",
    "closed",
  ];
  const categoryList = [
    "All",
    "Academic",
    "Facilities",
    "Harassment",
    "Discrimination",
    "Safety",
    "Administration",
    "Other",
  ];

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [filterStatusOpen, setFilterStatusOpen] = useState(false);
  const [filterCategoryOpen, setFilterCategoryOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [activeChatId, setActiveChatId] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [replyText, setReplyText] = useState("");

  // Derive recent activities from real data (last 3 entries)
  const recentActivities = useMemo(() => [...complaints].reverse().slice(0, 3), [complaints]);

  const dynamicCategories = useMemo(() => 
    categoryList.filter(c => c !== "All").map(cat => ({
      name: cat,
      count: complaints.filter(c => c.category === cat).length
    })), [complaints]);

useEffect(() => {
  fetchComplaints();
}, []);

useEffect(() => {
  const handleClickOutside = (event) => {
    // Close status update dropdown
    if (statusDropdownOpen && !event.target.closest('.status-dropdown')) {
      setStatusDropdownOpen(null);
    }
    // Close status filter dropdown
    if (filterStatusOpen && !event.target.closest('.status-filter-container')) {
      setFilterStatusOpen(false);
    }
    // Close category filter dropdown
    if (filterCategoryOpen && !event.target.closest('.category-filter-container')) {
      setFilterCategoryOpen(false);
    }
  };

  document.addEventListener('mousedown', handleClickOutside);
  return () => document.removeEventListener('mousedown', handleClickOutside);
}, [statusDropdownOpen, filterStatusOpen, filterCategoryOpen]);

const handleTabChange = (tab) => {
  setActiveTab(tab);
  setStatusFilter("all");
  setCategoryFilter("All");
  setSearchTerm("");
};

const fetchComplaints = async () => {
  try {
    const res = await fetch("http://localhost:5000/complaints");
    const data = await res.json();

    console.log(data);

    setComplaints(data);

  } catch (error) {
    console.log(error);
  }
};

const updateComplaintStatus = async (complaintId, newStatus) => {
  try {
    const res = await fetch(`http://localhost:5000/complaints/${complaintId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: newStatus }),
    });

    if (res.ok) {
      // Update local state using functional update to prevent stale state issues
      setComplaints(prevComplaints => prevComplaints.map(complaint =>
        complaint.id === complaintId
          ? { ...complaint, status: newStatus }
          : complaint
      ));
      setStatusDropdownOpen(null); // Close dropdown
    } else {
      console.error('Failed to update status');
    }
  } catch (error) {
    console.error('Error updating status:', error);
  }
};

const fetchMessages = async (complaintId) => {
  try {
    const res = await fetch(`http://localhost:5000/api/messages/${complaintId}`);
    if (res.ok) {
      const data = await res.json();
      setChatMessages(data);
    }
  } catch (error) {
    console.error("Error fetching messages:", error);
  }
};

const handleSendReply = async (complaintId) => {
  if (!replyText.trim()) return;
  try {
    const res = await fetch("http://localhost:5000/api/send-message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        complaint_id: complaintId,
        sender: "admin",
        message: replyText,
      }),
    });

    if (res.ok) {
      setReplyText("");
      fetchMessages(complaintId);
    }
  } catch (error) {
    console.error("Error sending reply:", error);
  }
};

const toggleChat = (complaintId) => {
  if (activeChatId === complaintId) {
    setActiveChatId(null);
  } else {
    setActiveChatId(complaintId);
    fetchMessages(complaintId);
  }
};

  const filteredComplaints = complaints.filter((item) => {
    // 1. Sidebar Tab Filter
    const matchesTab =
      activeTab === "all" ||
      activeTab === "dashboard" ||
      (activeTab === "high-priority" && item.priority?.toLowerCase() === "high") ||
      item.status?.toLowerCase() === activeTab;

    // 2. Search Bar Filter
    const matchesSearch =
      item.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id?.toString().includes(searchTerm);

    // 3. Status Dropdown Filter
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;

    // 4. Category Dropdown Filter
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;

    return matchesTab && matchesSearch && matchesStatus && matchesCategory;
  });


      

  return (
    <div className='flex h-screen bg-blue-100'>
      {/* SIDEBAR */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-blue-700 text-white transition-all duration-300 flex flex-col shadow-lg`}>
        
        {/* Logo/Header */}
        <div className='p-4 border-b border-blue-600 flex items-center justify-between'>
          {sidebarOpen && <h2 className='text-lg font-bold'>SCS</h2>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className='hover:bg-blue-600 p-2 rounded'>
            <FontAwesomeIcon icon={faChevronDown} className={`transition-transform ${sidebarOpen ? '' : 'rotate-90'}`} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className='flex-1 p-4 space-y-2'>
          <NavigationItem 
            icon={faWaveSquare} 
            label="Dashboard" 
            active={activeTab === 'dashboard'}
            onClick={() => handleTabChange('dashboard')}
            sidebarOpen={sidebarOpen}
          />
          <NavigationItem 
            icon={faFile} 
            label="All Complaints" 
            active={activeTab === 'all'}
            onClick={() => handleTabChange('all')}
            sidebarOpen={sidebarOpen}
          />
          <NavigationItem 
            icon={faClock} 
            label="Pending" 
            active={activeTab === 'pending'}
            onClick={() => handleTabChange('pending')}
            sidebarOpen={sidebarOpen}
          />
          <NavigationItem 
            icon={faArrowTrendUp} 
            label="In Progress" 
            active={activeTab === 'in-progress'}
            onClick={() => handleTabChange('in-progress')}
            sidebarOpen={sidebarOpen}
          />
          <NavigationItem 
            icon={faCircleCheck} 
            label="Resolved" 
            active={activeTab === 'resolved'}
            onClick={() => handleTabChange('resolved')}
            sidebarOpen={sidebarOpen}
          />
          <NavigationItem 
            icon={faTriangleExclamation} 
            label="High Priority" 
            active={activeTab === 'high-priority'}
            onClick={() => handleTabChange('high-priority')}
            sidebarOpen={sidebarOpen}
          />
          <NavigationItem 
            icon={faComments} 
            label="Chats" 
            active={activeTab === 'chats'}
            onClick={() => handleTabChange('chats')}
            sidebarOpen={sidebarOpen}
          />
        </nav>

        {/* Footer */}
        <div className='p-4 border-t border-blue-600'>
          {sidebarOpen && <p className='text-xs text-blue-200'>© 2026 SCS</p>}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className='flex-1 overflow-auto'>
        {/* Top Navigation Bar */}
        <div className='flex justify-between bg-blue-600 h-24 items-center px-8'>
          <span className='flex items-center gap-3'>
            <FontAwesomeIcon icon={faFile} className="text-4xl text-white"/>
            <h1 className='text-3xl text-white'>Student Complaint System</h1>
          </span>
        </div>

        {/* Content Area */}
<div className='container mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-8'>
          
          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div>
              <div className="flex m-5 justify-between mb-8">
                <span>
                  <h1 className="text-3xl font-bold">Dashboard</h1>
                  <p className="text-xl text-gray-400">Overview of all complaints</p>
                </span>
              </div>

              {/* Stats Cards */}
              <div className=" p-6 pb-0">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-14 rounded-2xl shadow-md flex justify-between items-start">
                  <div>
                    <p className="text-sm opacity-90">Total Complaints</p>
                    <h2 className="text-4xl font-bold mt-2">{stats.total}</h2>
                  </div>
                  <FontAwesomeIcon icon={faWaveSquare} className="text-xl opacity-80" />
                </div>

                <div className="bg-gradient-to-r from-orange-400 to-orange-500 text-white p-14 rounded-2xl shadow-md flex justify-between items-start">
                  <div>
                    <p className="text-sm opacity-90">Pending</p>
                    <h2 className="text-4xl font-bold mt-2">{stats.pending}</h2>
                  </div>
                  <FontAwesomeIcon icon={faClock} className="text-xl opacity-80" />
                </div>

                <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-14 rounded-2xl shadow-md flex justify-between items-start">
                  <div>
                    <p className="text-sm opacity-90">In Progress</p>
                    <h2 className="text-4xl font-bold mt-2">{stats.inProgress}</h2>
                  </div>
                  <FontAwesomeIcon icon={faArrowTrendUp} className="text-xl opacity-80" />
                </div>

                <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-14 rounded-2xl shadow-md flex justify-between items-start">
                  <div>
                    <p className="text-sm opacity-90">Resolved</p>
                    <h2 className="text-4xl font-bold mt-2">{stats.resolved}</h2>
                  </div>
                  <FontAwesomeIcon icon={faCircleCheck} className="text-xl opacity-80" />
                </div>
              </div>
              </div>

              <div className='grid grid-cols-1 md:grid-cols-3 m-5 gap-6'>
                <div className='bg-white px-6 py-10 rounded-xl shadow-md'>
                  <div className='flex justify-between mb-5'>
                    <h1 className='text-3xl font-bold '>High Priority</h1>
                    <FontAwesomeIcon icon={faTriangleExclamation} className='text-xl text-red-500' />
                  </div>
                  <span>
                    <p className='text-5xl text-red-500 font-bold'>{stats.highPriority}</p>
                    <p className='text-2xl text-gray-500'>Require immediate attention</p>
                  </span>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800">Resolution Rate</h3>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h1 className="text-3xl sm:text-4xl font-bold text-green-600">{stats.rate}%</h1>
                    <div className="flex-1">
                      <div className="w-full h-3 bg-gray-300 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-black rounded-full transition-all duration-500"
                          style={{ width: `${stats.rate}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 text-gray-500 text-sm">Overall resolution success</p>
                </div>

                <div className='bg-white px-6 py-10 rounded-xl shadow-md'>
                  <div className='flex justify-between mb-5'>
                    <h1 className='text-3xl font-bold '>Active Users</h1>
                    <FontAwesomeIcon icon={faUser} className='text-xl text-blue-400' />
                  </div>
                  <span>
                    <p className='text-5xl text-blue-500 font-bold'>{stats.students}</p>
                    <p className='text-2xl text-gray-500'>Unique Students</p>
                  </span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 sm:grid-cols-1 gap-6 m-5">
                <div className="bg-white rounded-xl shadow p-6">
                  <h2 className="text-lg font-semibold">Recent Activity</h2>
                  <p className="text-gray-500 text-sm mb-4">Latest Complaints Submitted</p>
                  <div className="space-y-4">
                    {recentActivities.map((item, i) => (
                      <div key={i} className="border rounded-lg p-4 flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium ">{item.subject}</h3>
                          {item.status === "pending" &&(
                            <span className="text-yellow-700 bg-yellow-100 px-3 py-1 text-xs rounded-full">pending</span>
                          )}
                          {item.status === "in-progress" &&(
                            <span className="text-blue-700 bg-blue-100 px-3 py-1 text-xs rounded-full">In Progress</span>
                          )}
                          {item.status === "resolved" &&(
                            <span className="text-green-700 bg-green-100 px-3 py-1 text-xs rounded-full">Resolved</span>
                          )}
                        </div>
                        <div>
                          <p className="text-gray-500 text-sm">{item.description}</p>
                          <div className="flex justify-between text-sm text-gray-500">
                            <span>{item.name}</span>
                            <span>ID: {item.id}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow p-6">
                  <h2 className="text-lg font-semibold">Complaints by Category</h2>
                  <p className="text-sm text-gray-500 mb-6">Distribution among categories</p>
                  <div className="space-y-4">
                    {dynamicCategories.map((cat)=>(
                      <div key={cat.name}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{cat.name}</span>
                          <span>{cat.count}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div 
                          className="bg-black h-2 rounded-full"
                          style={{ width: `${stats.total > 0 ? (cat.count / stats.total) * 100 : 0}%` }}>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CHATS TAB */}
          {activeTab === 'chats' && (
            <div className="flex h-[calc(100vh-160px)] gap-6 m-5">
              {/* Sidebar for chat list */}
              <div className="w-1/3 bg-white rounded-xl shadow overflow-hidden flex flex-col">
                <div className="p-4 border-b bg-gray-50">
                  <h2 className="font-bold text-lg">Conversations</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {complaints.length > 0 ? (
                    complaints.map((c) => (
                      <div 
                        key={c.id}
                        onClick={() => toggleChat(c.id)}
                        className={`p-4 border-b cursor-pointer hover:bg-blue-50 transition-colors ${activeChatId === c.id ? 'bg-blue-100 border-l-4 border-l-blue-600' : ''}`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="font-semibold text-sm truncate w-3/4">{c.subject}</h3>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                            c.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            c.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                          }`}>
                            {c.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 truncate">From: {c.name}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-gray-400 italic">No complaints available</div>
                  )}
                </div>
              </div>

              {/* Chat Window */}
              <div className="flex-1 bg-white rounded-xl shadow flex flex-col overflow-hidden">
                {activeChatId ? (
                  <>
                    <div className="p-4 border-b bg-gray-50">
                      <h2 className="font-bold">Chat with {complaints.find(c => c.id === activeChatId)?.name}</h2>
                      <p className="text-xs text-gray-500">Subject: {complaints.find(c => c.id === activeChatId)?.subject}</p>
                    </div>
                    <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50 flex flex-col">
                      {chatMessages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] rounded-2xl px-4 py-2 shadow-sm ${msg.sender === 'admin' ? 'bg-blue-600 text-white' : 'bg-white text-gray-800'}`}>
                            <p className="font-bold text-[10px] uppercase opacity-70 mb-1">{msg.sender}</p>
                            <p className="text-sm">{msg.message}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 border-t bg-white">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Type your reply..."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                          onKeyDown={(e) => e.key === 'Enter' && handleSendReply(activeChatId)}
                        />
                        <button 
                          onClick={() => handleSendReply(activeChatId)}
                          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50">
                    <FontAwesomeIcon icon={faComments} className="text-6xl mb-4 opacity-10" />
                    <p>Select a complaint to view communication history</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ALL/FILTERED COMPLAINTS TAB */}
          {(activeTab === 'all' || activeTab === 'pending' || activeTab === 'in-progress' || activeTab === 'resolved' || activeTab === 'high-priority') && (
            <div>
              <div className="flex m-5 justify-between mb-8">
                <span>
                  <h1 className="text-3xl font-bold capitalize">{activeTab === 'high-priority' ? 'High Priority Complaints' : activeTab.replace('-', ' ') + ' Complaints'}</h1>
                  <p className="text-xl text-gray-400">View and manage complaints</p>
                </span>
              </div>

              <div className="bg-white rounded-md shadow-lg border border-gray-200 m-5 mb-6">
                <div className="bg-blue-100">
                  <h3 className="text-2xl text-blue-500 p-5">Filter & Search Complaints</h3>
                </div>
                <div className="gap-5 m-5">
                  <input 
                    type="text" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder='Search by subject, description, or student name..' 
                    className="w-full mb-5 px-4 py-2 bg-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-gray-500"
                  />

                  <div className="relative w-full max-w-full mb-5 status-filter-container">
                    <div
                      onClick={() => setFilterStatusOpen(!filterStatusOpen)}
                      className="w-full bg-gray-100 px-4 py-3 rounded-lg flex justify-between items-center cursor-pointer border border-gray-200"
                    >
                      <span className="text-gray-700 capitalize">Status: {statusFilter}</span>
                      <FontAwesomeIcon
                        icon={faChevronDown}
                        className={`text-gray-500 transition-transform duration-200 ${filterStatusOpen ? "rotate-180" : ""}`}
                      />
                    </div>

                    {filterStatusOpen && (
                      <div className="absolute z-10 mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                        {statusFilters.map((item) => (
                          <div
                            key={item}
                            onClick={() => {
                              setStatusFilter(item);
                              setFilterStatusOpen(false);
                            }}
                            className={`px-4 py-3 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition ${
                              statusFilter === item ? "bg-gray-100 font-medium" : ""
                            }`}
                          >
                            <span>{item}</span>
                            {statusFilter === item && (
                              <FontAwesomeIcon icon={faCheck} className="text-gray-600" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="relative w-full max-w-full mb-5 category-filter-container">
                    <div
                      onClick={() => setFilterCategoryOpen(!filterCategoryOpen)}
                      className="w-full bg-gray-100 px-4 py-3 rounded-lg flex justify-between items-center cursor-pointer border border-gray-200"
                    >
                      <span className="text-gray-700">Category: {categoryFilter}</span>
                      <FontAwesomeIcon
                        icon={faChevronDown}
                        className={`text-gray-500 transition-transform duration-200 ${filterCategoryOpen ? "rotate-180" : ""}`}
                      />
                    </div>

                    {filterCategoryOpen && (
                      <div className="absolute z-10 mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                        {categoryList.map((item) => (
                          <div
                            key={item}
                            onClick={() => {
                              setCategoryFilter(item);
                              setFilterCategoryOpen(false);
                            }}
                            className={`px-4 py-3 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition ${
                              categoryFilter === item ? "bg-gray-100 font-medium" : ""
                            }`}
                          >
                            <span>{item}</span>
                            {categoryFilter === item && (
                              <FontAwesomeIcon icon={faCheck} className="text-gray-600" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Complaints List */}
              <div className="space-y-6 m-5">
                {filteredComplaints.length > 0 ? (
                  filteredComplaints.map((complaint)=>(
                    <div key={complaint.id} className="bg-white p-6 rounded-xl shadow border-l-4 border-blue-500">
                      <div className="flex justify-between items-center">
                        <h2 className="text-lg font-semibold">
                          {complaint.subject}
                          <span className={`ml-2 text-xs font-bold ${
                            complaint.priority==="high" ? "text-red-500" : "text-blue-500"
                          }`}>
                            {complaint.priority}
                          </span>
                        </h2> 
                        {/* Status Dropdown */}
                        <div className="relative status-dropdown">
                          <button 
                            onClick={() => setStatusDropdownOpen(statusDropdownOpen === complaint.id ? null : complaint.id)}
                            className={`text-xs px-3 py-1 rounded-full flex items-center gap-2 ${
                              complaint.status ==="pending"
                                ?"bg-yellow-100 text-yellow-700"
                                :complaint.status === "in-progress"
                                ?"bg-blue-100 text-blue-700"
                                :"bg-green-100 text-green-700"
                            }`}
                          >
                            {complaint.status}
                            <FontAwesomeIcon 
                              icon={faChevronDown} 
                              className={`text-xs transition-transform ${statusDropdownOpen === complaint.id ? 'rotate-180' : ''}`}
                            />
                          </button>

                          {/* Status Options Dropdown */}
                          {statusDropdownOpen === complaint.id && (
                            <div className="absolute right-0 mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                              {['pending', 'in-progress', 'resolved'].map((status) => (
                                <button
                                  key={status}
                                  onClick={() => updateComplaintStatus(complaint.id, status)}
                                  className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg ${
                                    status === 'pending' ? 'text-yellow-700' :
                                    status === 'in-progress' ? 'text-blue-700' : 'text-green-700'
                                  }`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="mt-4 text-gray-500">
                        Submitted by: {complaint.name} ({complaint.matric})
                      </p>
                      <p className="mt-4 text-gray-500">{complaint.description}</p>
                      <div className="flex items-center gap-4 mt-4 text-sm ">
                        <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded">
                          {complaint.category}
                        </span>
                        {complaint.response &&(<span className="text-green-600"> ✓ has response</span>)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-white p-8 rounded-xl shadow text-center">
                    <p className="text-gray-500 text-lg">No complaints found</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
