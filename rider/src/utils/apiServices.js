import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: 'https://equios-node-795560498566.asia-south1.run.app',
    // baseURL: 'http://localhost:4000',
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
    delete data.name;
    delete data.user_type;
    return axiosInstance.post('/auth/user_check', data);
}

const registerUser = async (data) => {
    return axiosInstance.post('/auth/user_register', data);
}

const getClubs = async()=>{
    return axiosInstance.get(`/club/get_all_clubs`);
}

const updateUser = async(data)=>{
    return axiosInstance.put(`/user/update_user`, data);
}

const getHorseStats = async()=>{
    return axiosInstance.get(`/user/get_horses`);
}

const getRiderStats = async()=>{
    return axiosInstance.get(`/auth/get_riders`);
}

const getHorseResults = async(horse_id)=>{
    return axiosInstance.get(`/event/get_eventResultByHorseId?horse_id=${horse_id}`);
}

const getRiderResults = async(rider_id)=>{
    return axiosInstance.get(`/event/get_eventResultByHorseId?rider_id=${rider_id}`);
}

const getPastEvents = async()=>{
    return axiosInstance.get(`/event/getAllEvents`);
}

const getClubEvents = async(club_id)=>{
    return axiosInstance.get(`/event/get_eventByClubId?club_id=${club_id}`);
}


const getEventCategories = async(event_id)=>{
    return axiosInstance.get(`/event/get_eventCategoryByEventId?event_id=${event_id}`);
}

const getResults = async(event_id)=>{
    return axiosInstance.get(`/event/get_eventResultByEventId?category_id=${event_id}`);
}

const getCalendar = async()=>{
    return axiosInstance.get(`event/get_calendar`);
}

const updatePassword = async(data)=>{
    return axiosInstance.patch(`/auth/update_password`, data);
}

const sendRestPasswordEmail = async(data)=>{
    return axiosInstance.post(`/auth/forgot_password`, data);
}

const uploadImage = async(data) => {
    return axiosInstance.post(`/user/upload_file`, data, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
}


export { loginUser, registerUser, getClubs, getHorseStats, getRiderStats, getHorseResults, getRiderResults, getPastEvents, getEventCategories, getClubEvents, getResults, getCalendar, updatePassword,updateUser,uploadImage, sendRestPasswordEmail };
