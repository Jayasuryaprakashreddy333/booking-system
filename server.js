import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import adminRoutes from './routes/adminRoute.js';
import userRoutes from './routes/user.Route.js';
const app = express();
app.use(cors());
app.use(express.json());


app.use('/admin', adminRoutes);
app.use('/user', userRoutes);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
