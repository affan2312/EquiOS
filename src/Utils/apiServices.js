import axios from "axios";


let backUrl = "https://equios-node-795560498566.asia-south1.run.app";

const adminLogin = async(data) => {
    const response = await axios.post(`${backUrl}/auth/user_check`, data);
    return response;
}

export { adminLogin };