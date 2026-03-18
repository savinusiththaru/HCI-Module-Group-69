import axios from 'axios';

const API_URL = 'http://localhost:5001/api/designs/';
const ORDER_URL = 'http://localhost:5001/api/orders/';

const getDesigns = async (token) => {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    const response = await axios.get(API_URL, config);
    return response.data;
};

const saveDesign = async (designData, token) => {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    const response = await axios.post(API_URL, designData, config);
    return response.data;
};

const deleteDesign = async (id, token) => {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    const response = await axios.delete(API_URL + id, config);
    return response.data;
};

const saveLog = async (logData, token) => {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    const response = await axios.post(API_URL + 'logs', logData, config);
    return response.data;
};

const getLogs = async (token) => {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    const response = await axios.get(API_URL + 'logs', config);
    return response.data;
};

const createOrder = async (orderData, token) => {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    const response = await axios.post(ORDER_URL, orderData, config);
    return response.data;
};

const getOrders = async (token) => {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    const response = await axios.get(ORDER_URL, config);
    return response.data;
};

const designService = {
    getDesigns,
    saveDesign,
    deleteDesign,
    saveLog,
    getLogs,
    createOrder,
    getOrders,
};

export default designService;
