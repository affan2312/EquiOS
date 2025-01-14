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

export { adminLogin, getRiders, createRider, getHourse, createHourse };