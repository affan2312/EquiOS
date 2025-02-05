import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: 'https://equios-node-795560498566.asia-south1.run.app',
    headers: {
        'Content-Type': 'application/json',
    }
});

axiosInstance.interceptors.request.use(
    async (config) => {
        try {
            return config;
        } catch (error) {
            return Promise.reject({
                success: false,
                error: 'Request configuration error'
            });
        }
    }
);

axiosInstance.interceptors.response.use(
    (response) => {
        try {
            return { success: true, data: response.data };
        } catch (error) {
            return Promise.reject({
                success: false,
                error: 'Response parsing error'
            });
        }
    },
    (error) => {
        return Promise.reject({
            success: false,
            error: error.response?.data?.message || 'An error occurred'
        });
    }
);

const loginUser = async (data) => {
    data.user_type = "Rider";
    delete data.name;
    return axiosInstance.post('/auth/user_check', data);
}

const registerUser = async (data) => {
    return axiosInstance.post('/auth/user_register', data);
}

const getClubs = async()=>{
    return axiosInstance.get(`/club/get_all_clubs`);
}

const getHorseStats = async()=>{
    return axiosInstance.get(`/user/get_horses`);
}

const getRiderStats = async()=>{
    return axiosInstance.get(`/auth/get_riders`);
}

export { loginUser, registerUser, getClubs, getHorseStats, getRiderStats };
