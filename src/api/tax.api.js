import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5001/api"
});

export const fetchFTAReports = async () => {
    const res = await API.get("/tax/reports");
    return res.data;
};
