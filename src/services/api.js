import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// This runs before every request
API.interceptors.request.use((req) => {
    const profile = localStorage.getItem('profile');
    if (profile) {
        req.headers.Authorization = `Bearer ${JSON.parse(profile).token}`;
    }
    return req;
});

export const loginUser = (formData) => API.post('/users/login', formData);
export const registerUser = (formData) => API.post('/users', formData);
export const saveScore = (scoreData) => API.post('/results', scoreData);
export const fetchLeaderboard = () => API.get('/results/leaderboard');
export const fetchMyScores = () => API.get('/results/my-scores');