
import { useEffect, useState } from "react";
import { fetchPatients, searchPatients } from "../services/api";
import PatientCard from "../components/PatientCard";

function Dashboard({ user, onAddPatient, onViewDetails }) {

    const role = user?.role || "staff";

  const welcomeMessage =
    role === "admin"
      ? "Manage patients, staff and healthcare operations."
      : role === "doctor"
      ? "Review patient records and manage clinical care."
      : "Manage patient records and patient information.";
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPatients, setTotalPatients] = useState(0);

  const [filters, setFilters] = useState({
    sortBy: "newest",
    gender: "all",
    minAge: "",
    maxAge: "",
  });

  const limit = 5;

  useEffect(() => {
    const loadPatients = async () => {
      setLoading(true);
      setError("");

      try {
        const keyword = searchTerm.trim();

        const data = keyword
          ? await searchPatients(keyword, page, limit, filters)
          : await fetchPatients(page, limit, filters);

        setPatients(data.data || []);
        setTotalPages(data.totalPages || 1);
        setTotalPatients(data.total || 0);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(loadPatients, 300);

    return () => clearTimeout(timer);
  }, [page, searchTerm, filters]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
    setPage(1);
  };

  return (
    <div className="dashboard">
      {/* Dashboard Welcome Section */}
      <div className="dashboard-header">
        <div className="dashboard-welcome">
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h1>
  {role === "admin"
    ? "Admin Dashboard"
    : role === "doctor"
    ? "Doctor Dashboard"
    : "Staff Dashboard"}
</h1>

<p>{welcomeMessage}</p>
         
        </div>

        <button className="add-patient-btn" onClick={onAddPatient}>
          <span>+</span> Add New Patient
        </button>
      </div>

      {/* Statistics */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">♙</span>
            <span className="stat-label">PATIENT RECORDS</span>
          </div>
          <h2>{totalPatients}</h2>
          <p className="stat-description">Total registered patients</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">▣</span>
            <span className="stat-label">VISITS</span>
          </div>
          <h2>--</h2>
          <p className="stat-description">Visits scheduled today</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">✚</span>
            <span className="stat-label">DEPARTMENTS</span>
          </div>
          <h2>--</h2>
          <p className="stat-description">Medical departments</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span className="stat-icon">♧</span>
            <span className="stat-label">STAFF</span>
          </div>
          <h2>--</h2>
          <p className="stat-description">Active healthcare staff</p>
        </div>
      </div>

      {/* Patient Directory */}
      <div className="patient-section">
        <div className="patient-section-header">
          <div>
            <span className="dashboard-eyebrow">
              PATIENT DIRECTORY
            </span>
            <h2>Recent Patients</h2>
            <p>
              Quick access to recently registered patient records.
            </p>
          </div>

          <span className="patient-count">
            {totalPatients} Records
          </span>
        </div>

        {/* Search */}
        <div className="patient-search-container">
          <span className="patient-search-icon">⌕</span>

          <input
            type="text"
            placeholder="Search by name, Patient ID, condition or diagnosis..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
          />

          {searchTerm && (
            <button
              className="clear-search-btn"
              onClick={() => handleSearchChange("")}
            >
              ×
            </button>
          )}
        </div>

        {/* Sorting and Filters */}
        <div className="patient-filter-bar">
          <div className="filter-group">
            <label htmlFor="sortPatients">Sort by</label>
            <select
              id="sortPatients"
              value={filters.sortBy}
              onChange={(e) =>
                handleFilterChange("sortBy", e.target.value)
              }
            >
              <option value="newest">Newest to Oldest</option>
              <option value="oldest">Oldest to Newest</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filterGender">Gender</label>
            <select
              id="filterGender"
              value={filters.gender}
              onChange={(e) =>
                handleFilterChange("gender", e.target.value)
              }
            >
              <option value="all">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="filter-group age-filter">
            <label htmlFor="minAge">Min Age</label>
            <input
              id="minAge"
              type="number"
              min="0"
              placeholder="Min"
              value={filters.minAge}
              onChange={(e) =>
                handleFilterChange("minAge", e.target.value)
              }
            />
          </div>

          <div className="filter-group age-filter">
            <label htmlFor="maxAge">Max Age</label>
            <input
              id="maxAge"
              type="number"
              min="0"
              placeholder="Max"
              value={filters.maxAge}
              onChange={(e) =>
                handleFilterChange("maxAge", e.target.value)
              }
            />
          </div>

          <button
            className="reset-filters-btn"
            onClick={() => {
              setFilters({
                sortBy: "newest",
                gender: "all",
                minAge: "",
                maxAge: "",
              });
              setSearchTerm("");
              setPage(1);
            }}
          >
            Reset Filters
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <p className="dashboard-message">
            Loading patients...
          </p>
        )}

        {/* Error */}
        {error && <p className="error-message">{error}</p>}

        {/* Empty Database */}
        {!loading &&
          !error &&
          totalPatients === 0 &&
          !searchTerm.trim() && (
            <div className="empty-patients">
              <div className="empty-icon">♙</div>
              <h3>No patient records yet</h3>
              <p>Add your first patient to get started.</p>

              <button
                className="add-patient-btn"
                onClick={onAddPatient}
              >
                + Add Patient
              </button>
            </div>
          )}

        {/* No Matching Patients */}
        {!loading &&
          !error &&
          totalPatients === 0 &&
          searchTerm.trim() && (
            <div className="empty-patients">
              <h3>No matching patients found</h3>
              <p>
                Try searching with another name, ID,
                medical condition or diagnosis.
              </p>
            </div>
          )}

        {/* Patient Cards */}
        {!loading && !error && patients.length > 0 && (
          <div className="patient-grid">
            {patients.map((patient) => (
              <PatientCard
                key={patient._id}
                patient={patient}
                onViewDetails={onViewDetails}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && totalPatients > 0 && (
          <div className="pagination-container">
            <button
              className="pagination-btn"
              onClick={() => setPage((prev) => prev - 1)}
              disabled={page === 1}
            >
              ← Previous
            </button>

            <span className="pagination-info">
              Page {page} of {totalPages}
            </span>

            <button
              className="pagination-btn"
              onClick={() => setPage((prev) => prev + 1)}
              disabled={page >= totalPages}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;




