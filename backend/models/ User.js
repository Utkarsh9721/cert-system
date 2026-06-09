import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  studentId: { 
    type: String, 
    required: true, 
    unique: true 
  },
  name: { 
    type: String, 
    required: true, 
    trim: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  department: { 
    type: String, 
    required: true, 
    trim: true 
  },
  dateOfBirth: { 
    type: Date 
  },
  parentName: { 
    type: String 
  },
  enrollmentDate: { 
    type: Date, 
    default: Date.now 
  },
  role: { 
    type: String, 
    enum: ['student', 'admin', 'faculty'], 
    default: 'student',
    required: true  // Make sure this is required
  }
}, { 
  timestamps: true 
});

// Add index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ studentId: 1 });

export default mongoose.model('User', userSchema);