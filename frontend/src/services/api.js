
const API_URL = "http://localhost:5000/api";

export const fetchPatients = async (page = 1, limit = 5) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/patients?page=${page}&limit=${limit}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch patients");
  }

  return response.json();
};

export const searchPatients = async (keyword, page = 1, limit = 5) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/patients/search?keyword=${encodeURIComponent(keyword)}&page=${page}&limit=${limit}`,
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
