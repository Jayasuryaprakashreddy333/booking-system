import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();


const prisma = new PrismaClient();

export async function userRegister(req, res) {
    const { username, email, password } = req.body; 
    try {
        if (!username || !email || !password) {
            return res.status(400).json({ message: "Username, email and password are required" });
        }
        const existingUser = await prisma.users.findUnique({
            where: { email }
        });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.users.create({
            data: { username, email, password: hashedPassword }
        });
        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export async function userLogin(req, res) {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }   
        const user = await prisma.users.findUnique({
            where: { email }
        });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid password" });
        }
        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "1h" });
        res.status(200).json({ message: "Login successful", jwt_token: token });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export async function gettrains(req, res) {
    try {
        const { departure_from, arrival_to, departure_datetime } = req.body;
        const trains = await prisma.trains.findMany({
            where: {
                departure_from,
                arrival_to,
                departure_datetime
            }
        });
        res.status(200).json({ trains: trains });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export async function viewSeatAvailability(req, res) {
    try {
        const { train_id } = req.params;
        const seats = await prisma.seats.findMany({
            where: {
                train_id: Number(train_id),
                is_available: 1
            }
        });
        res.status(200).json({ seats: seats });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }   
}

export async function bookSeat(req, res) {
    const { user_id, train_id, seat_id } = req.body;
    try {
        if (!user_id || !train_id || !seat_id) {
            return res.status(400).json({ message: "User ID, Train ID and Seat Number are required" });
        }
        const seat = await db.prepare(`SELECT * FROM seats WHERE train_id = ? AND id = ? AND is_available = 1;`).get(train_id, seat_id);
        if (!seat) {
            return res.status(404).json({ message: "Seat not available" });
        }
        const booking = await prisma.bookings.create({
            data: { user_id, train_id, seat_id }
        });
        await prisma.seats.update({
            where: { id: seat.id },
            data: { is_available: 0 }
        });
        res.status(201).json({ message: "seats are hold make payment" ,booking_id: booking.id ,price: seat.seat_price});
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export async function makePayment(req, res) {
    const { booking_id, upi_id, debit_card_number, credit_card_number, amount } = req.body; 
    try {
        if (!booking_id || !amount || (!upi_id && !debit_card_number && !credit_card_number)) {
            return res.status(400).json({ message: "Booking ID, amount and payment details are required" });
        }
        await prisma.payments.create({
            data: { booking_id, upi_id, debit_card_number, credit_card_number, amount }
        });
        res.status(201).json({ message: "Payment successful", total_paid: amount });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}


export async function cancelBooking(req, res) {
    const { booking_id } = req.params;
    try {
        if (!booking_id) {
            return res.status(400).json({ message: "Booking ID is required" });
        }
        const booking = await prisma.bookings.findUnique({
            where: { id: Number(booking_id) }
        });
        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }
        await prisma.bookings.delete({
            where: { id: Number(booking_id) }
        });
        await prisma.seats.update({
            where: { id: booking.seat_id },
            data: { is_available: 1 }
        });
        res.status(200).json({ message: "Booking cancelled successfully" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}