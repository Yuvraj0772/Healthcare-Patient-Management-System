
import { useState } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import AddPatient from "./pages/AddPatient";
import PatientDetails from "./pages/PatientDetails";
import EditPatient from "./pages/EditPatient";
import PatientRegister from "./pages/PatientRegister";
import "./App.css";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [page, setPage] = useState("dashboard");
  const [authPage, setAuthPage] = useState("login");
  const [selectedPatient, setSelectedPatient] = useState(null);

  const handleLogin = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);

    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));

    setPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setPage("dashboard");
    setSelectedPatient(null);
  };

  const handlePatientAdded = () => {
    setPage("dashboard");
  };

  const handleViewDetails = (patient) => {
    setSelectedPatient(patient);
    setPage("details");
  };

 const handleEditPatient = () => {
  if (["doctor", "admin"].includes(user?.role)) {
    setPage("editPatient");
  } else {
    setPage("details");
  }
};

  const handlePatientUpdated = () => {
    setSelectedPatient(null);
    setPage("dashboard");
  };

 if (!token) {
  return authPage === "register" ? (
    <PatientRegister
      onBackToLogin={() => setAuthPage("login")}
    />
  ) : (
    <Login
      onLogin={handleLogin}
      onRegister={() => setAuthPage("register")}
    />
  );
}

  return (
    <div className="app-layout">
      <Navbar user={user} />

      <div className="main-layout">
        <Sidebar user={user} />

        <main className="main-content">
          {page === "dashboard" && (
            <Dashboard
  user={user}
  onAddPatient={() => setPage("addPatient")}
  onViewDetails={handleViewDetails}
/>
          )}

          {page === "addPatient" && (
            <AddPatient
  user={user}
  onPatientAdded={handlePatientAdded}
  onCancel={() => setPage("dashboard")}
/>
          )}

          {page === "details" && (
            <PatientDetails
  patient={selectedPatient}
  user={user}
  onBack={() => setPage("dashboard")}
  onEdit={handleEditPatient}
/>
          )}

          {page === "editPatient" && (
            <EditPatient
              patient={selectedPatient}
              user={user}
              onCancel={() => setPage("details")}
              onPatientUpdated={handlePatientUpdated}
            />
          )}

          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </main>
      </div>
    </div>
  );
}

export default App;


