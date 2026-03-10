import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const sendSessionData = async (keystrokeHistory, token) => {
  try {
    const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
    const response = await axios.post(`${API_URL}/analytics/session`, {
      keystrokeHistory
    }, config);
    return response.data;
  } catch (error) {
    console.error('Error sending session data:', error);
    throw error;
  }
};
