import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';

dotenv.config();
import router from './routes/user.routes.js';


import { connectdb } from './db/connectdb.js';
import router2 from './routes/map.route.js';
import router3 from './routes/complaint.route.js';
import router4 from './routes/officer.route.js';
import router5 from './routes/worker.route.js';
import router7 from './routes/task.route.js';

const app = express();

app.use(express.json({limit: "50mb"}));
app.use(express.urlencoded({ limit: "50mb",extended: true }));
app.use(cookieParser());

// --- Security Middlewares ---
// Set security HTTP headers
app.use(helmet());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Prevent parameter pollution
app.use(hpp());

// Limit requests from same API
const limiter = rateLimit({
  max: 200, // Limit each IP to 200 requests per 15 mins
  windowMs: 15 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in 15 minutes!'
});
app.use('/user/login', limiter);
app.use('/officer/login', limiter);
app.use('/user/register', limiter);
// ----------------------------
const allowedOrigins = [
  process.env.frontend,
  "http://localhost:5173",
  "http://localhost:5174",
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g., Postman, curl)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy: origin ${origin} not allowed`));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  credentials: true,
}));


import { errorHandler } from './middlewares/error.middleware.js';

app.use('/user', router);
app.use('/map',router2);
app.use('/complaint',router3);
app.use('/officer',router4);
app.use('/worker',router5);
app.use('/task',router7);

app.use(errorHandler);

export default app;

