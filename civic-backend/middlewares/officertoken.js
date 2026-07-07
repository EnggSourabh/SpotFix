import jwt from "jsonwebtoken";



export const verifyToken2 = (req, res, next) => {
    // Strictly rely on httpOnly cookie for XSS protection
    const token = req.cookies.token2;
    if (!token) {
        return res.status(401).json({ error: "No token provided" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
};

