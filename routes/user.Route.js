import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
const userrouter = express.Router();
import { userRegister, userLogin, gettrains, viewSeatAvailability, cancelBooking, bookSeat,makePayment } from '../controllers/usercontrollers.js';
userrouter.post('/register', userRegister);
userrouter.post('/login', userLogin);
userrouter.post('/gettrains', authenticateUser, gettrains);
userrouter.get('/viewseats/:train_id', authenticateUser, viewSeatAvailability);
userrouter.post('/bookseat', authenticateUser, bookSeat);
userrouter.post('/makepayment', authenticateUser, makePayment);
userrouter.delete('/cancelbooking/:booking_id', authenticateUser, cancelBooking);

export default userrouter;