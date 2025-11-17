import { projectId, publicAnonKey } from './info';

const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-febf2185`;

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${publicAnonKey}`,
};

// ==================== COORDINATORS ====================

export const getCoordinators = async () => {
  try {
    const response = await fetch(`${API_URL}/coordinators`, { headers });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching coordinators:', error);
    throw error;
  }
};

export const createCoordinator = async (coordinator: any) => {
  try {
    const response = await fetch(`${API_URL}/coordinators`, {
      method: 'POST',
      headers,
      body: JSON.stringify(coordinator),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error creating coordinator:', error);
    throw error;
  }
};

// ==================== FORM TEMPLATES ====================

export const getForms = async () => {
  try {
    const response = await fetch(`${API_URL}/forms`, { headers });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching forms:', error);
    throw error;
  }
};

export const createForm = async (form: any) => {
  try {
    const response = await fetch(`${API_URL}/forms`, {
      method: 'POST',
      headers,
      body: JSON.stringify(form),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error creating form:', error);
    throw error;
  }
};

export const updateForm = async (id: string, form: any) => {
  try {
    const response = await fetch(`${API_URL}/forms/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(form),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error updating form:', error);
    throw error;
  }
};

export const deleteForm = async (id: string) => {
  try {
    const response = await fetch(`${API_URL}/forms/${id}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error deleting form:', error);
    throw error;
  }
};

// ==================== PARTICIPANTS ====================

export const getParticipants = async () => {
  try {
    const response = await fetch(`${API_URL}/participants`, { headers });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching participants:', error);
    throw error;
  }
};

export const createParticipant = async (participant: any) => {
  try {
    const response = await fetch(`${API_URL}/participants`, {
      method: 'POST',
      headers,
      body: JSON.stringify(participant),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error creating participant:', error);
    throw error;
  }
};

export const updateParticipant = async (id: string, participant: any) => {
  try {
    const response = await fetch(`${API_URL}/participants/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(participant),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error updating participant:', error);
    throw error;
  }
};

// ==================== NOTIFICATIONS ====================

export const getNotifications = async () => {
  try {
    const response = await fetch(`${API_URL}/notifications`, { headers });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

export const createNotification = async (notification: any) => {
  try {
    const response = await fetch(`${API_URL}/notifications`, {
      method: 'POST',
      headers,
      body: JSON.stringify(notification),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

export const deleteNotification = async (id: string) => {
  try {
    const response = await fetch(`${API_URL}/notifications/${id}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

// ==================== ATTENDANCE ====================

export const getAttendance = async () => {
  try {
    const response = await fetch(`${API_URL}/attendance`, { headers });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching attendance:', error);
    throw error;
  }
};

export const saveAttendance = async (record: any) => {
  try {
    const response = await fetch(`${API_URL}/attendance`, {
      method: 'POST',
      headers,
      body: JSON.stringify(record),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error saving attendance:', error);
    throw error;
  }
};
