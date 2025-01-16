import axios from "axios";


let backUrl = "https://equios-node-795560498566.asia-south1.run.app";

const adminLogin = async(data) => {
    const response = await axios.post(`${backUrl}/auth/user_check`, data);
    return response;
}

const getRiders = async() => {
    const response = await axios.get(`${backUrl}/auth/get_riders`);
    return response;
}

const createRider = async(data) => {
    const response = await axios.post(`${backUrl}/auth/user_register`, data);
    return response;
}

const getHourse = async()=>{
    const response = await axios.get(`${backUrl}/user/get_horses`);
    return response;
}

const createHourse = async(data)=>{
    const response = await axios.post(`${backUrl}/user/create_horse`, data);
    return response;
}

const deleteHourse = async(data)=>{
    const response = await axios.delete(`${backUrl}/user/delete_horse`, data);
    return response;
}

const updateHourse = async(id, data)=>{
    const response = await axios.put(`${backUrl}/user/update_horse`, data);
    return response;
}

const deleteRider = async(id)=>{
    const response = await axios.delete(`${backUrl}/auth/delete_user/${id}`);
    return response;
}

const updateRider = async(id, data)=>{
    const response = await axios.put(`${backUrl}/auth/update_user`, data);
    return response;
}

const getClubs = async()=>{
    const response = await axios.get(`${backUrl}/club/get_all_clubs`);
    return response;
}

const createClub = async(data)=>{
    const response = await axios.post(`${backUrl}/club/create_club`, data);
    return response;
}

export { adminLogin, getRiders, createRider, getHourse, createHourse, deleteHourse, updateHourse, deleteRider, getClubs, updateRider, createClub };
