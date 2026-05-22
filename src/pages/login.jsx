import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        navigate("/admin");
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      console.error("Login attempt failed:", err);
      setError("Could not connect to the server. Please ensure your backend is running on port 5000.");
    }
  };

  return (
    <div className="bg-gradient-to-b from-blue-600 to-blue-500 bg-cover bg-center min-h-screen flex items-center justify-center">
{/* login page */}
      <div className=" bg-white/10 backdrop-blur-sm items-center px-6 sm:px-12 py-8 sm:py-12 justify-center text-center rounded-lg max-w-md w-full mx-4">
        <h1 className="text-xl sm:text-2xl md:text-3xl text-white font-extrabold">School Complaint System</h1>
        <h1 className="mt-1 text-sm sm:text-lg font-semibold text-white/90">ADMIN LOGIN</h1>
        {error && <p className="text-red-300 mt-2 font-bold">{error}</p>}
        <input 
          type="text" placeholder="Username" className="rounded-md m-5 p-2 w-full text-black" 
          value={username} onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
        />
        <input 
          type="password" placeholder="password" className="rounded-md m-5 p-2 w-full text-black" 
          value={password} onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
        />
        
        <button onClick={handleLogin} className="mt-4 bg-white text-center font-bold rounded-xl p-2 w-full sm:w-40 hover:bg-blue-400 hover:text-black border-none text-blue-600 sm:text-blue-600 md:text-black md:sm:text-inherit">
          Login
        </button>
      </div>

    </div>
  )
}