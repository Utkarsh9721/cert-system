import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_2024';
const BLOCKCHAIN_API_URL = process.env.BLOCKCHAIN_API_URL || 'http://localhost:8080';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Silent Cloudinary config check (no sensitive data logged)
if (process.env.NODE_ENV === 'development') {
  console.log('☁️ Cloudinary configured');
}

// ================== CORS CONFIGURATION ==================
// Update the allowedOrigins array in your server.js (around line 40)
// ================== CORS CONFIGURATION - COMPLETE FIX ==================
cd ~/Desktop/cert-system/backend

# Edit server.js
nano server.js

# Add your Vercel URL to allowedOrigins
# Then save (Ctrl+O, Enter, Ctrl+X)
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5000',
  'https://certificatexs.netlify.app',
  'https://authentication-system-eosin.vercel.app',
  'https://authentication-system-taupe.vercel.app',
  'https://authentication-system-phi-coral.vercel.app',
  'https://authentication-system-xi.vercel.app',
  'https://authentication-system-psi.vercel.app',
  'https://authentication-system-rho.vercel.app',
  'https://cert-system-five.vercel.app',  // ← ADD THIS (your current frontend)
  'https://cert-system-1.onrender.com',    // ← ADD THIS (your backend itself)
  'https://blockchain-service.raiutkarsh544.workers.dev',
  process.env.FRONTEND_URL
].filter(Boolean);

// Function to check if origin is a Vercel preview deployment
const isVercelPreview = (origin) => {
  if (!origin) return false;
  // Match any vercel.app subdomain
  const vercelPattern = /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/;
  return vercelPattern.test(origin);
};

// Function to check if origin is a Netlify preview deployment
const isNetlifyPreview = (origin) => {
  if (!origin) return false;
  const netlifyPattern = /^https:\/\/[a-zA-Z0-9-]+\.netlify\.app$/;
  return netlifyPattern.test(origin);
};

// Enable CORS with proper options
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, etc)
    if (!origin) {
      return callback(null, true);
    }
    
    // Allow all Vercel preview deployments
    if (isVercelPreview(origin)) {
      console.log('✅ CORS allowed Vercel preview:', origin);
      return callback(null, true);
    }
    
    // Allow all Netlify preview deployments
    if (isNetlifyPreview(origin)) {
      console.log('✅ CORS allowed Netlify preview:', origin);
      return callback(null, true);
    }
    
    // Check against allowed origins list
    if (allowedOrigins.includes(origin)) {
      console.log('✅ CORS allowed origin:', origin);
      callback(null, true);
    } else {
      console.log('❌ CORS blocked origin:', origin);
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With', 'Origin'],
  exposedHeaders: ['Content-Length', 'X-Requested-With'],
  optionsSuccessStatus: 200,
  preflightContinue: false
}));

// Handle preflight requests explicitly
app.options('*', (req, res) => {
  const origin = req.headers.origin;
  
  if (isVercelPreview(origin) || isNetlifyPreview(origin) || allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept, X-Requested-With');
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Max-Age', '86400');
    res.sendStatus(200);
  } else {
    console.log('❌ Preflight blocked for origin:', origin);
    res.sendStatus(403);
  }
});
// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// MongoDB Connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

// Import models
import User from './models/ User.js';
import Certificate from './models/Certificate.js';

// Multer configuration
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { 
    fileSize: 50 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// Utility functions
const generateUniqueId = (prefix) => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `${prefix}${timestamp}${random}`.toUpperCase();
};

// Cloudinary upload function
const uploadToCloudinary = (fileBuffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const {
      folder = 'documents',
      resource_type = 'auto',
      public_id_prefix = '',
      tags = []
    } = options;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type,
        public_id: public_id_prefix ? `${public_id_prefix}_${Date.now()}` : undefined,
        tags: ['university', ...tags],
        allowed_formats: ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx'],
        timeout: 60000,
        quality: 'auto',
        fetch_format: 'auto',
        transformation: [
          { quality: 'auto:best' },
          { fetch_format: 'auto' }
        ]
      },
      (error, result) => {
        if (error) {
          console.error('❌ Cloudinary upload error');
          reject(error);
        } else {
          console.log('✅ Cloudinary upload successful');
          resolve(result);
        }
      }
    );
    
    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

// Get folder path
const getFolderPath = (userId, userType, documentType = 'documents') => {
  const folderMap = {
    student: `users/${userId}/${documentType}`,
    admin: `admin/${documentType}`,
    public: `public/${documentType}`
  };
  
  return folderMap[userType] || `misc/${documentType}`;
};

// Blockchain API call
const callBlockchainAPI = async (endpoint, data) => {
  try {
    let response;
    
    if (endpoint === '/api/certificates/issue') {
      try {
        response = await axios.post(`${BLOCKCHAIN_API_URL}${endpoint}`, data, {
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          timeout: 30000
        });
        
        if (response.data && (response.data.status === 201 || response.data.success === true)) {
          return {
            success: true,
            message: response.data.message || 'Certificate recorded in blockchain',
            data: response.data.data || response.data,
            txHash: response.data.tx_hash || response.data.transactionHash,
            blockNumber: response.data.block_number || response.data.blockNumber,
            blockIndex: response.data.block_index || response.data.block_index
          };
        } else {
          return {
            success: false,
            message: response.data.message || 'Blockchain registration failed',
            data: response.data
          };
        }
      } catch (certError) {
        console.error('❌ Blockchain API error');
        
        // Fallback for development
        if (process.env.NODE_ENV === 'development') {
          return { 
            success: true, 
            message: 'Certificate recorded in blockchain (simulated)',
            data: { 
              certificate_id: data.certificate_id, 
              status: 'recorded',
              tx_hash: `simulated_tx_${Date.now()}`,
              block_number: Math.floor(Math.random() * 1000) + 1,
              block_index: Math.floor(Math.random() * 100) + 1
            }
          };
        }
        
        return {
          success: false,
          message: 'Blockchain service unavailable'
        };
      }
    } 
    else if (endpoint === '/api/students/register') {
      try {
        response = await axios.post(`${BLOCKCHAIN_API_URL}${endpoint}`, data, {
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          timeout: 15000
        });
        
        if (response.data && response.data.status === 201) {
          return {
            success: true,
            message: response.data.message || 'Student registered in blockchain',
            data: response.data.data
          };
        } else {
          return {
            success: false,
            message: response.data.message || 'Blockchain registration failed',
            data: response.data
          };
        }
      } catch (error) {
        console.error('❌ Blockchain registration error');
        return {
          success: false,
          message: 'Blockchain service unavailable'
        };
      }
    }
    else {
      response = await axios.get(`${BLOCKCHAIN_API_URL}${endpoint}`, {
        headers: { 'Accept': 'application/json' },
        timeout: 10000
      });
      
      return { 
        success: true, 
        data: response.data 
      };
    }
    
  } catch (error) {
    console.error('❌ Blockchain API error');
    return { 
      success: false, 
      message: 'Blockchain service error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    };
  }
};

// ================== ADMIN AUTHENTICATION MIDDLEWARE ==================
const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false,
        message: 'Access token required' 
      });
    }

    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Access token required' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('❌ Admin authentication error');
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// ================== ADMIN ROUTES ==================

// Dashboard statistics
app.get('/api/admin/dashboard', authenticateAdmin, async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalCertificates = await Certificate.countDocuments();
    const pendingCertificates = await Certificate.countDocuments({ status: 'pending' });
    const verifiedCertificates = await Certificate.countDocuments({ status: 'verified' });
    const rejectedCertificates = await Certificate.countDocuments({ status: 'rejected' });

    const recentStudents = await User.find({ role: 'student' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('studentId name email department createdAt')
      .lean();

    const recentCertificates = await Certificate.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('certificateId certificateName studentName status createdAt')
      .lean();

    res.json({
      success: true,
      dashboard: {
        totals: {
          students: totalStudents,
          certificates: totalCertificates,
          pending: pendingCertificates,
          verified: verifiedCertificates,
          rejected: rejectedCertificates
        },
        recentStudents: recentStudents.map(student => ({
          ...student,
          enrollmentDate: student.createdAt
        })),
        recentCertificates
      }
    });
  } catch (error) {
    console.error('❌ Dashboard error');
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data'
    });
  }
});

// Get all students
app.get('/api/admin/students', authenticateAdmin, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .sort({ createdAt: -1 })
      .select('-password')
      .lean();

    res.json({
      success: true,
      students,
      count: students.length
    });
  } catch (error) {
    console.error('❌ Get students error');
    res.status(500).json({
      success: false,
      message: 'Error fetching students'
    });
  }
});

// Get all certificates
app.get('/api/admin/certificates', authenticateAdmin, async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .sort({ createdAt: -1 })
      .select('-cloudinaryPublicId -blockchainTxHash')
      .lean();

    const certificatesWithStudents = await Promise.all(
      certificates.map(async (cert) => {
        const student = await User.findOne({ studentId: cert.studentId })
          .select('name email department')
          .lean();
        
        return {
          ...cert,
          student: student || {
            name: cert.studentName,
            email: 'Unknown',
            department: 'Unknown'
          }
        };
      })
    );

    res.json({
      success: true,
      certificates: certificatesWithStudents,
      count: certificatesWithStudents.length
    });
  } catch (error) {
    console.error('❌ Get certificates error');
    res.status(500).json({
      success: false,
      message: 'Error fetching certificates'
    });
  }
});

// Update certificate status
app.put('/api/admin/certificates/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!['pending', 'verified', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const certificate = await Certificate.findById(id);
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    const student = await User.findOne({ studentId: certificate.studentId })
      .select('name email studentId')
      .lean();

    const updatedCertificate = await Certificate.findByIdAndUpdate(
      id,
      { 
        status,
        verifiedAt: status === 'verified' ? new Date() : null,
        verifiedBy: status === 'verified' ? req.user._id : null
      },
      { new: true }
    ).lean();
    
    res.json({
      success: true,
      message: `Certificate status updated to ${status}`,
      certificate: {
        id: updatedCertificate._id,
        certificateId: updatedCertificate.certificateId,
        certificateName: updatedCertificate.certificateName,
        studentName: updatedCertificate.studentName,
        student: student || { name: updatedCertificate.studentName, email: 'Unknown' },
        status: updatedCertificate.status,
        verifiedAt: updatedCertificate.verifiedAt,
        verifiedBy: req.user.name
      }
    });
  } catch (error) {
    console.error('❌ Update certificate status error');
    res.status(500).json({
      success: false,
      message: 'Error updating certificate status'
    });
  }
});

// Get certificate file for admin
app.get('/api/admin/certificates/:id/file', authenticateAdmin, async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    if (!certificate.cloudinaryUrl) {
      return res.status(404).json({
        success: false,
        message: 'Certificate file not available'
      });
    }
    
    res.json({
      success: true,
      downloadUrl: certificate.cloudinaryUrl,
      fileName: certificate.originalFileName || `${certificate.certificateId}.${certificate.fileExtension}`,
      certificateId: certificate.certificateId,
      studentName: certificate.studentName
    });
  } catch (error) {
    console.error('❌ Get certificate file error');
    res.status(500).json({
      success: false,
      message: 'Error fetching certificate file'
    });
  }
});

// ================== REGULAR ROUTES ==================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true,
    message: 'Backend server is running',
    timestamp: new Date().toISOString()
  });
});

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, department, dateOfBirth, parentName, enrollmentDate } = req.body;

    if (!name || !email || !password || !department) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const studentId = generateUniqueId('STU');

    // Register in blockchain
    const blockchainData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: '********',
      department: department.trim(),
      date_of_birth: dateOfBirth || '',
      parent_name: parentName || '',
      enrollment_date: enrollmentDate || new Date().toISOString().split('T')[0]
    };

    const blockchainResult = await callBlockchainAPI('/api/students/register', blockchainData);

    // Save to MongoDB
    const mongoUser = new User({
      studentId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      department: department.trim(),
      dateOfBirth,
      parentName,
      enrollmentDate,
      role: 'student'
    });

    await mongoUser.save();

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: mongoUser._id, 
        email: mongoUser.email, 
        role: mongoUser.role,
        studentId: mongoUser.studentId,
        name: mongoUser.name
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const userResponse = {
      id: mongoUser._id,
      studentId: mongoUser.studentId,
      name: mongoUser.name,
      email: mongoUser.email,
      department: mongoUser.department,
      role: mongoUser.role,
      enrollmentDate: mongoUser.enrollmentDate
    };

    res.status(201).json({
      success: true,
      message: blockchainResult.success 
        ? 'Student registered successfully with blockchain' 
        : 'Student registered successfully',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('❌ Registration error');
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'User with this email or student ID already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error during registration'
    });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Check for admin login
    if (email === 'admin@university.edu' && password === 'admin123') {
      let adminUser = await User.findOne({ email: 'admin@university.edu' });
      
      if (!adminUser) {
        const hashedPassword = await bcrypt.hash('admin123', 12);
        adminUser = new User({
          studentId: 'ADMIN001',
          name: 'System Administrator',
          email: 'admin@university.edu',
          password: hashedPassword,
          department: 'Administration',
          role: 'admin'
        });
        await adminUser.save();
      }

      const token = jwt.sign(
        {
          userId: adminUser._id,
          email: adminUser.email,
          role: 'admin',
          studentId: adminUser.studentId,
          name: adminUser.name
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      const userResponse = {
        id: adminUser._id,
        studentId: adminUser.studentId,
        name: adminUser.name,
        email: adminUser.email,
        department: adminUser.department,
        role: 'admin'
      };

      return res.json({
        success: true,
        message: 'Admin login successful',
        token,
        user: userResponse
      });
    }

    // Regular user login
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        role: user.role,
        studentId: user.studentId,
        name: user.name
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const userResponse = {
      id: user._id,
      studentId: user.studentId,
      name: user.name,
      email: user.email,
      department: user.department,
      role: user.role,
      enrollmentDate: user.enrollmentDate
    };

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('❌ Login error');
    res.status(500).json({
      success: false,
      message: 'Internal server error during login'
    });
  }
});

// Profile
app.get('/api/profile', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Access token required' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('❌ Profile error');
    res.status(500).json({
      success: false,
      message: 'Error fetching profile'
    });
  }
});

// Certificate upload
app.post('/api/certificates/upload', upload.single('certificateFile'), async (req, res) => {
  let cloudinaryResult = null;
  
  try {
    // Authentication
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Access token required' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Parse form data
    const {
      certificateType,
      certificateName,
      issueDate,
      expiryDate,
      issuingAuthority,
      credits,
      gpa,
      grade,
      academicYear,
      semester,
      description
    } = req.body;

    // Validation
    if (!certificateType || !certificateName || !issueDate || !issuingAuthority) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Certificate file is required'
      });
    }

    // Generate certificate ID
    const certificateId = generateUniqueId('CERT');
    const studentId = user.studentId;
    const folderPath = getFolderPath(studentId, user.role, 'certificates');

    // Upload to Cloudinary
    try {
      cloudinaryResult = await uploadToCloudinary(req.file.buffer, {
        folder: folderPath,
        resource_type: 'auto',
        public_id_prefix: `cert_${certificateId}`,
        tags: ['certificate', studentId, certificateId, certificateType, 'blockchain']
      });
    } catch (cloudinaryError) {
      console.error('❌ Cloudinary upload failed');
      return res.status(500).json({
        success: false,
        message: 'Failed to upload certificate to cloud storage'
      });
    }

    // Prepare data for blockchain
    const blockchainData = {
      user_id: studentId,
      certificate_type: certificateType,
      certificate_id: certificateId,
      certificate_name: certificateName,
      issue_date: issueDate,
      expiry_date: expiryDate || '',
      issuing_authority: issuingAuthority,
      certificate_data: certificateName,
      credits: parseInt(credits) || 0,
      gpa: parseFloat(gpa) || 0.0,
      grade: grade || '',
      academic_year: academicYear || '',
      semester: semester || '',
      description: description || '',
      cloudinary_url: cloudinaryResult.secure_url,
      cloudinary_folder: folderPath,
      file_name: req.file.originalname,
      file_size: req.file.size,
      file_type: req.file.mimetype,
      file_extension: req.file.originalname.split('.').pop().toLowerCase(),
      student_name: user.name,
      student_email: user.email,
      student_department: user.department,
      timestamp: new Date().toISOString(),
      record_type: 2
    };

    // Send to blockchain
    const blockchainResult = await callBlockchainAPI('/api/certificates/issue', blockchainData);

    // Save to MongoDB
    const newCertificate = new Certificate({
      certificateId,
      studentId,
      studentName: user.name,
      certificateType,
      certificateName,
      issueDate,
      expiryDate: expiryDate || null,
      issuingAuthority,
      
      // Cloudinary details
      cloudinaryPublicId: cloudinaryResult.public_id,
      cloudinaryUrl: cloudinaryResult.secure_url,
      cloudinaryFolder: folderPath,
      cloudinaryVersion: cloudinaryResult.version,
      cloudinaryFormat: cloudinaryResult.format,
      cloudinaryResourceType: cloudinaryResult.resource_type,
      cloudinaryBytes: cloudinaryResult.bytes,
      cloudinaryWidth: cloudinaryResult.width,
      cloudinaryHeight: cloudinaryResult.height,
      cloudinaryTags: ['certificate', studentId, certificateId, certificateType],
      
      // File details
      originalFileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      fileExtension: req.file.originalname.split('.').pop().toLowerCase(),
      
      // Academic details
      credits: parseInt(credits) || 0,
      gpa: parseFloat(gpa) || 0.0,
      grade: grade || null,
      academicYear: academicYear || null,
      semester: semester || null,
      description: description || '',
      
      // Blockchain integration
      blockchainVerified: blockchainResult.success,
      blockchainTxHash: blockchainResult.txHash || null,
      blockchainBlockNumber: blockchainResult.blockNumber || null,
      blockchainTimestamp: new Date(),
      blockchainNetwork: 'university_blockchain',
      
      // Status
      status: 'pending',
      
      // Uploader info
      uploadedBy: {
        userId: user._id,
        userType: user.role,
        userName: user.name,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      },
      
      tags: [certificateType, issuingAuthority, 'blockchain_certificate']
    });

    await newCertificate.save();

    // Prepare response
    const certificateResponse = {
      id: newCertificate._id,
      certificateId: newCertificate.certificateId,
      certificateName: newCertificate.certificateName,
      certificateType: newCertificate.certificateType,
      issueDate: newCertificate.issueDate,
      status: newCertificate.status,
      blockchainVerified: newCertificate.blockchainVerified,
      blockchainTxHash: newCertificate.blockchainTxHash,
      blockchainBlockNumber: newCertificate.blockchainBlockNumber,
      cloudinaryUrl: newCertificate.cloudinaryUrl,
      cloudinaryFolder: newCertificate.cloudinaryFolder,
      fileSize: newCertificate.fileSize,
      fileType: newCertificate.fileType,
      downloadUrl: newCertificate.cloudinaryUrl,
      uploadedAt: newCertificate.createdAt,
      uploadedBy: newCertificate.uploadedBy
    };
    
    res.status(201).json({
      success: true,
      message: blockchainResult.success 
        ? 'Certificate uploaded successfully and recorded in blockchain' 
        : 'Certificate uploaded successfully',
      certificate: certificateResponse,
      blockchainDetails: {
        success: blockchainResult.success,
        message: blockchainResult.message,
        txHash: blockchainResult.txHash,
        blockNumber: blockchainResult.blockNumber,
        blockIndex: blockchainResult.blockIndex
      }
    });
  } catch (error) {
    console.error('❌ Certificate upload error');
    
    // Clean up if there was an error after Cloudinary upload
    if (cloudinaryResult) {
      try {
        await cloudinary.uploader.destroy(cloudinaryResult.public_id);
      } catch (deleteError) {
        // Silent cleanup
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error uploading certificate'
    });
  }
});

// Get user certificates
app.get('/api/certificates/my-certificates', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Access token required' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const certificates = await Certificate.find({ studentId: decoded.studentId })
      .sort({ createdAt: -1 })
      .select('-cloudinaryPublicId -blockchainTxHash')
      .lean();

    const certificatesWithUrls = certificates.map(cert => ({
      ...cert,
      downloadUrl: cert.cloudinaryUrl,
      previewUrl: cert.cloudinaryUrl?.replace('/upload/', '/upload/w_300,h_300,c_fill/'),
      fileSizeFormatted: cert.fileSize ? 
        (cert.fileSize > 1024 * 1024 ? 
          (cert.fileSize / (1024 * 1024)).toFixed(2) + ' MB' : 
          (cert.fileSize / 1024).toFixed(2) + ' KB') : 
        '0 KB'
    }));

    res.json({
      success: true,
      certificates: certificatesWithUrls,
      count: certificates.length
    });
  } catch (error) {
    console.error('❌ Get certificates error');
    res.status(500).json({
      success: false,
      message: 'Error fetching certificates'
    });
  }
});

// Download certificate
app.get('/api/certificates/download/:id', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Access token required' 
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found'
      });
    }

    if (decoded.studentId !== certificate.studentId && decoded.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    if (!certificate.cloudinaryUrl) {
      return res.status(404).json({
        success: false,
        message: 'Certificate file not available'
      });
    }

    res.json({
      success: true,
      downloadUrl: certificate.cloudinaryUrl,
      fileName: certificate.originalFileName || 'certificate',
      certificateId: certificate.certificateId,
      blockchainVerified: certificate.blockchainVerified
    });
  } catch (error) {
    console.error('❌ Download certificate error');
    res.status(500).json({
      success: false,
      message: 'Error downloading certificate'
    });
  }
});

// ================== BLOCKCHAIN ENDPOINTS ==================

// Test blockchain connection
app.get('/api/test-blockchain', async (req, res) => {
  try {
    const response = await axios.get(`${BLOCKCHAIN_API_URL}/api/health`, { 
      timeout: 5000 
    });
    
    res.json({
      success: true,
      message: 'Blockchain connection successful!',
      data: response.data,
      blockchainUrl: BLOCKCHAIN_API_URL
    });
  } catch (error) {
    console.error('❌ Blockchain connection failed');
    res.status(503).json({
      success: false,
      message: 'Blockchain connection failed',
      blockchainUrl: BLOCKCHAIN_API_URL
    });
  }
});

// Get blockchain data
app.get('/api/blockchain/data', async (req, res) => {
  try {
    const response = await axios.get(`${BLOCKCHAIN_API_URL}/api/blockchain/data`, { 
      timeout: 10000 
    });
    
    res.json({
      success: true,
      message: 'Blockchain data retrieved',
      data: response.data,
      count: response.data?.length || 0
    });
  } catch (error) {
    console.error('❌ Blockchain data error');
    res.status(503).json({
      success: false,
      message: 'Blockchain service is unavailable',
      data: [],
      count: 0
    });
  }
});

// Get blockchain info
app.get('/api/blockchain/info', async (req, res) => {
  try {
    const response = await axios.get(`${BLOCKCHAIN_API_URL}/api/blockchain/info`, { 
      timeout: 10000 
    });
    
    res.json({
      success: true,
      message: 'Blockchain is connected',
      data: response.data
    });
  } catch (error) {
    console.error('❌ Blockchain info error');
    res.status(503).json({
      success: false,
      message: 'Blockchain service is unavailable',
      data: {
        block_count: 0,
        user_count: 0,
        last_block_index: 0,
        status: 'disconnected'
      }
    });
  }
});

// Create default admin user
const createDefaultAdmin = async () => {
  try {
    let existingAdmin = await User.findOne({ email: 'admin@university.edu' });
    
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 12);
      const adminUser = new User({
        studentId: 'ADMIN001',
        name: 'System Administrator',
        email: 'admin@university.edu',
        password: hashedPassword,
        department: 'Administration',
        role: 'admin'
      });
      
      await adminUser.save();
      console.log('✅ Default admin user created');
    } else {
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log('🔄 Updated existing user to admin role');
      }
    }
  } catch (error) {
    console.error('❌ Error creating admin user');
  }
};

// Error handling middleware
app.use((error, req, res, next) => {
  if (error.name === 'MulterError') {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 50MB.'
      });
    }
  }
  
  console.error('❌ Unhandled error');
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found`
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();
    await createDefaultAdmin();
    
    app.listen(PORT, () => {
      console.log(`\n🚀 Server started on port ${PORT}`);
      console.log(`📊 Admin login: admin@university.edu / admin123`);
      console.log(`=====================================\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server');
    process.exit(1);
  }
};

startServer();
