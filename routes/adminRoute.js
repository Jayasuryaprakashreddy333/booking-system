import express from "express";
import { authenticateAdmin } from "../middleware/auth.js";
const adminrouter = express.Router();

import { adminRegister,adminLogin, addTrain,viewBookings,cancelTrain,viewCancelledBookings,viewPayments,viewTrains } from "../controllers/admincontrollers.js";

adminrouter.post('/register', adminRegister);
adminrouter.post('/login',adminLogin);
adminrouter.post('/addtrain', authenticateAdmin, addTrain);
adminrouter.get('/viewbookings', authenticateAdmin, viewBookings);
adminrouter.delete('/canceltrain/:train_id', authenticateAdmin, cancelTrain);
adminrouter.get('/viewcancelledbookings', authenticateAdmin, viewCancelledBookings);
adminrouter.get('/viewpayments', authenticateAdmin, viewPayments);
adminrouter.get('/viewtrains', authenticateAdmin, viewTrains);


export default adminrouter;