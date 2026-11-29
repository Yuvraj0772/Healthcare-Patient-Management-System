
const API_URL = "http://localhost:5000/api";

// Fetch patients with pagination, sorting and filters
export const fetchPatients = async (
  page = 1,
  limit = 5,
  filters = {}
) => {
  const token = localStorage.getItem("token");

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sortBy: filters.sortBy || "newest",
  });

  if (filters.gender && filters.gender !== "all") {
    params.append("gender", filters.gender);
  }

  if (filters.minAge !== "" && filters.minAge !== undefined) {
    params.append("minAge", filters.minAge);
  }

  if (filters.maxAge !== "" && filters.maxAge !== undefined) {
    params.append("maxAge", filters.maxAge);
  }

  const response = await fetch(
    `${API_URL}/patients?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch patients");
  }

  return data;
};

// Search patients with pagination, sorting and filters
export const searchPatients = async (
  keyword,
  page = 1,
  limit = 5,
  filters = {}
) => {
  const token = localStorage.getItem("token");

  const params = new URLSearchParams({
    keyword,
    page: String(page),
    limit: String(limit),
    sortBy: filters.sortBy || "newest",
  });

  if (filters.gender && filters.gender !== "all") {
    params.append("gender", filters.gender);
  }

  if (filters.minAge !== "" && filters.minAge !== undefined) {
    params.append("minAge", filters.minAge);
  }

  if (filters.maxAge !== "" && filters.maxAge !== undefined) {
    params.append("maxAge", filters.maxAge);
  }

  const response = await fetch(
    `${API_URL}/patients/search?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to search patients");
  }

  return data;
};

// Add patient
export const addPatient = async (patientData) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/patients`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(patientData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to add patient");
  }

  return data;
};

// Update patient
export const updatePatient = async (id, patientData) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/patients/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(patientData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update patient");
  }

  return data;
};

export default API_URL;

