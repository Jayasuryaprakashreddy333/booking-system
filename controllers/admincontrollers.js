import { PrismaClient } from "@prisma/client";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();

export async function adminRegister(req, res) {
    const { username, password } = req.body;

    try {
        if (!username || !password) {
            return res.status(400).json({ message: "Username and password are required" });
        }

        const existingAdmin = await prisma.admins.findUnique({
            where: { username }
        });

        if (existingAdmin) {
            return res.status(409).json({ message: "Admin already exists" });
        }

        const hashed = await bcrypt.hash(password, 10);

        await prisma.admins.create({
            data: { username, password: hashed }
        });

        res.status(201).json({ message: "Admin registered successfully" });

    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}


export async function adminLogin(req, res) {
    const { username, password } = req.body;

    try {
        const admin = await prisma.admins.findUnique({
            where: { username }
        });

        if (!admin) return res.status(404).json({ message: "Admin not found" });

        const valid = await bcrypt.compare(password, admin.password);
        if (!valid) return res.status(401).json({ message: "Invalid password" });

        const token = jwt.sign(
            { id: admin.id, username: admin.username },
            process.env.admin_jwt_secret,
            { expiresIn: "1h" }
        );

        res.status(200).json({ message: "Login successful", jwt_token: token });

    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}


export async function addTrain(req, res) {
    const { train_number, departure_from, arrival_to, departure_datetime, arrival_datetime, available_seats } = req.body;

    try {
        await prisma.trains.create({
            data: {
                train_number,
                departure_from,
                arrival_to,
                departure_datetime,
                arrival_datetime,
                available_seats: Number(available_seats)
            }
        });

        res.status(201).json({ message: "Train added successfully" });

    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export async function viewBookings(req, res) {
    try {
        const bookings = await prisma.bookings.findMany({
            include: { user: true, train: true, seat: true }
        });

        res.status(200).json({ bookings });

    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}


export async function cancelTrain(req, res) {
    const { train_id } = req.params;    
    try {
        if (!train_id) {
            return res.status(404).json({ message: "enter train id" });
        }
        const train = await prisma.trains.delete({
            where: { id: Number(train_id) }
        });
        res.status(200).json({ message: "Train cancelled successfully" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export async function viewUsers(req, res) {
    try {
        const users = await prisma.users.findMany();
        res.status(200).json({ users });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}
export async function viewTrains(req, res) {
    try {
        const trains = await prisma.trains.findMany();
        res.status(200).json({ trains });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

export async function viewPayments(req, res) {
    try {
        const payments = await prisma.payments.findMany();
        res.status(200).json({ payments });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}
export async function viewCancelledBookings(req, res) {
    try {
        const cancelledBookings = await prisma.cancelled_bookings.findMany();
        res.status(200).json({ cancelledBookings });
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

