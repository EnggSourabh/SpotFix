import User from "../models/user.model.js";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10).max(15),
  password: z.string().min(8)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const register = async (req,res, next) => {
    try {
        const validated = registerSchema.safeParse(req.body);
        if (!validated.success) {
            return res.status(400).json({ error: "Invalid input data", details: validated.error.errors });
        }
        const { name, email, phone, password } = validated.data;
        
        const existingUser = await User.findOne({ email:email });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists" });
        }
        const user = await User.create({ name, email, password,phone});
        if(!user) {
            return res.status(400).json({ error: "User registration failed" });
        }
        res.status(201).json({ user ,message:"User registered successfully",success:true });
    } catch(err) {
        next(err);
    }
}

export const login = async (req,res, next) => {
    try {
        const validated = loginSchema.safeParse(req.body);
        if (!validated.success) {
            return res.status(400).json({ error: "Invalid input data" });
        }
        let { email, password } = validated.data;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: "Invalid credentials" });
        }
        
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ error: "Invalid credentials" });
        }
        const token = user.generateAuthToken();
        if (!token) {
            return res.status(500).json({ error: "Token generation failed" });
        }
        const isProduction = process.env.NODE_ENV === 'production';
        res.cookie("token", token, { 
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 24 * 60 * 60 * 1000, // 1 day
        });
        res.status(200).json({ user, token, message: "User logged in successfully", success: true });
    } catch(err) {
        next(err);
    }
}



export const profile = async (req, res) => {
    const userId = req.user._id;
    console.log(userId)
    const user = await User.findById(userId);
    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json({ user, message: "User profile fetched successfully", success: true });
}



export const logout = (req, res) => {
    
    res.clearCookie("token");
    res.status(200).json({ message: "User logged out successfully", success: true });
}

