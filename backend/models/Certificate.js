import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema({
  certificateId: { 
    type: String, 
    unique: true,
    required: true,
    index: true
  },
  studentId: { 
    type: String, 
    required: true,
    index: true
  },
  studentName: {
    type: String,
    required: true
  },
  certificateType: { 
    type: String, 
    required: true,
    index: true,
    enum: ['degree', 'diploma', 'transcript', 'certification', 'achievement', 'course_completion', 'other']
  },
  certificateName: { 
    type: String, 
    required: true 
  },
  issueDate: { 
    type: String, 
    required: true 
  },
  expiryDate: { 
    type: String,
    default: null
  },
  issuingAuthority: { 
    type: String, 
    required: true,
    index: true
  },
  
  // ================== CLOUDINARY STORAGE DETAILS ==================
  cloudinaryPublicId: { 
    type: String, 
    required: true,
    unique: true,
    index: true
  },
  cloudinaryUrl: { 
    type: String, 
    required: true 
  },
  cloudinaryFolder: { 
    type: String, 
    required: true,
    default: 'certificates',
    index: true
  },
  cloudinaryVersion: { 
    type: String 
  },
  cloudinaryFormat: { 
    type: String,
    enum: ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx', null]
  },
  cloudinaryResourceType: { 
    type: String,
    default: 'image',
    enum: ['image', 'raw', 'video', 'auto']
  },
  cloudinaryBytes: { 
    type: Number,
    min: 0
  },
  cloudinaryWidth: { 
    type: Number,
    min: 0
  },
  cloudinaryHeight: { 
    type: Number,
    min: 0
  },
  cloudinaryTags: [{ 
    type: String,
    index: true
  }],
  cloudinarySignature: { 
    type: String 
  },
  
  // ================== ORIGINAL FILE METADATA ==================
  originalFileName: { 
    type: String,
    required: true
  },
  fileSize: { 
    type: Number,
    required: true,
    min: 0
  },
  fileType: { 
    type: String,
    required: true
  },
  fileExtension: {
    type: String,
    required: true
  },
  
  // ================== VERIFICATION & STATUS ==================
  verificationHash: { 
    type: String,
    index: true
  },
  status: { 
    type: String, 
    default: 'pending',
    enum: ['pending', 'verified', 'rejected', 'archived'],
    index: true
  },
  statusHistory: [{
    status: { type: String },
    changedBy: { type: String },
    changedAt: { type: Date, default: Date.now },
    reason: { type: String }
  }],
  
  // ================== ACADEMIC DETAILS ==================
  credits: { 
    type: Number,
    default: 0,
    min: 0
  },
  gpa: { 
    type: Number,
    default: 0.0,
    min: 0.0,
    max: 4.0
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F', 'P', 'NP', null]
  },
  academicYear: {
    type: String
  },
  semester: {
    type: String,
    enum: ['Fall', 'Spring', 'Summer', 'Winter', null]
  },
  
  // ================== BLOCKCHAIN INTEGRATION ==================
  blockchainVerified: {
    type: Boolean,
    default: false,
    index: true
  },
  blockchainTxHash: {
    type: String,
    index: true
  },
  blockchainBlockNumber: {
    type: Number
  },
  blockchainTimestamp: {
    type: Date
  },
  blockchainNetwork: {
    type: String,
    default: 'local'
  },
  
  // ================== UPLOADER INFORMATION ==================
  uploadedBy: {
    userId: { 
      type: String,
      required: true 
    },
    userType: { 
      type: String,
      required: true,
      enum: ['admin', 'student', 'faculty', 'system']
    },
    userName: { 
      type: String,
      required: true 
    },
    ipAddress: {
      type: String
    },
    userAgent: {
      type: String
    }
  },
  
  // ================== ADDITIONAL METADATA ==================
  description: {
    type: String,
    maxLength: 500
  },
  tags: [{
    type: String,
    index: true
  }],
  isPublic: {
    type: Boolean,
    default: false,
    index: true
  },
  accessPermissions: [{
    userId: String,
    permission: {
      type: String,
      enum: ['view', 'download', 'edit']
    },
    grantedAt: Date,
    grantedBy: String
  }],
  
  // ================== TIMESTAMPS ==================
  createdAt: { 
    type: Date, 
    default: Date.now,
    index: true
  },
  updatedAt: { 
    type: Date, 
    default: Date.now,
    index: true
  },
  verifiedAt: { 
    type: Date 
  },
  archivedAt: { 
    type: Date 
  }
});

// ================== COMPOUND INDEXES ==================
certificateSchema.index({ studentId: 1, status: 1 });
certificateSchema.index({ certificateType: 1, status: 1 });
certificateSchema.index({ issuingAuthority: 1, issueDate: -1 });
certificateSchema.index({ studentId: 1, certificateType: 1 });
certificateSchema.index({ cloudinaryFolder: 1, createdAt: -1 });
certificateSchema.index({ uploadedBy: 1, createdAt: -1 });
certificateSchema.index({ tags: 1, status: 1 });
certificateSchema.index({ academicYear: 1, semester: 1 });

// ================== VIRTUAL FIELDS ==================
certificateSchema.virtual('fileSizeFormatted').get(function() {
  if (!this.fileSize) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(this.fileSize) / Math.log(k));
  return parseFloat((this.fileSize / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
});

certificateSchema.virtual('isExpired').get(function() {
  if (!this.expiryDate) return false;
  const expiry = new Date(this.expiryDate);
  const now = new Date();
  return expiry < now;
});

certificateSchema.virtual('daysUntilExpiry').get(function() {
  if (!this.expiryDate) return null;
  const expiry = new Date(this.expiryDate);
  const now = new Date();
  const diffTime = expiry - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

certificateSchema.virtual('cloudinaryThumbnailUrl').get(function() {
  if (!this.cloudinaryUrl) return null;
  // Generate thumbnail URL (300px width)
  return this.cloudinaryUrl.replace('/upload/', '/upload/w_300,h_300,c_fill/');
});

certificateSchema.virtual('cloudinaryPreviewUrl').get(function() {
  if (!this.cloudinaryUrl) return null;
  // Generate preview URL (800px width)
  return this.cloudinaryUrl.replace('/upload/', '/upload/w_800,h_600,c_fill/');
});

certificateSchema.virtual('formattedIssueDate').get(function() {
  if (!this.issueDate) return null;
  return new Date(this.issueDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// ================== PRE-SAVE MIDDLEWARE ==================
certificateSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Generate file extension from originalFileName
  if (this.originalFileName && !this.fileExtension) {
    this.fileExtension = this.originalFileName.split('.').pop().toLowerCase();
  }
  
  // Generate Cloudinary tags if not present
  if (!this.cloudinaryTags || this.cloudinaryTags.length === 0) {
    this.cloudinaryTags = [
      'certificate',
      this.studentId,
      this.certificateId,
      this.certificateType,
      `uploaded_by_${this.uploadedBy.userType}`
    ];
  }
  
  // Add general tags if not present
  if (!this.tags || this.tags.length === 0) {
    this.tags = [
      this.certificateType,
      this.issuingAuthority
    ];
    
    if (this.academicYear) this.tags.push(this.academicYear);
    if (this.semester) this.tags.push(this.semester);
  }
  
  // Update status history if status changed
  if (this.isModified('status')) {
    if (!this.statusHistory) this.statusHistory = [];
    
    this.statusHistory.push({
      status: this.status,
      changedBy: this.uploadedBy.userId,
      changedAt: new Date(),
      reason: `Status changed to ${this.status}`
    });
    
    // Set verifiedAt timestamp if status is verified
    if (this.status === 'verified' && !this.verifiedAt) {
      this.verifiedAt = new Date();
    }
    
    // Set archivedAt timestamp if status is archived
    if (this.status === 'archived' && !this.archivedAt) {
      this.archivedAt = new Date();
    }
  }
  
  next();
});

// ================== STATIC METHODS ==================
certificateSchema.statics.findByStudentId = function(studentId, options = {}) {
  const query = this.find({ studentId });
  
  if (options.status) {
    query.where('status', options.status);
  }
  
  if (options.certificateType) {
    query.where('certificateType', options.certificateType);
  }
  
  if (options.sort) {
    query.sort(options.sort);
  } else {
    query.sort({ issueDate: -1 });
  }
  
  return query;
};

certificateSchema.statics.findByCloudinaryFolder = function(folderPath) {
  return this.find({ cloudinaryFolder: folderPath })
    .sort({ createdAt: -1 });
};

certificateSchema.statics.getStatistics = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalSize: { $sum: '$fileSize' }
      }
    },
    {
      $group: {
        _id: null,
        statusCounts: { $push: { status: '$_id', count: '$count' } },
        totalDocuments: { $sum: '$count' },
        totalStorage: { $sum: '$totalSize' }
      }
    }
  ]);
  
  return stats.length > 0 ? stats[0] : { statusCounts: [], totalDocuments: 0, totalStorage: 0 };
};

certificateSchema.statics.getExpiringCertificates = async function(days = 30) {
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + days);
  
  return this.find({
    expiryDate: { $ne: null },
    expiryDate: { $lte: targetDate.toISOString().split('T')[0] },
    status: { $in: ['verified', 'pending'] }
  }).sort({ expiryDate: 1 });
};

// ================== INSTANCE METHODS ==================
certificateSchema.methods.getDownloadUrl = function(options = {}) {
  const baseUrl = this.cloudinaryUrl;
  
  if (!options.download || !options.attachmentName) {
    return baseUrl;
  }
  
  // Add download/attachment parameters
  const url = new URL(baseUrl);
  if (options.download) {
    url.searchParams.append('fl_attachment', options.attachmentName || this.originalFileName);
  }
  
  if (options.format && options.format !== this.cloudinaryFormat) {
    url.searchParams.append('f_auto', options.format);
  }
  
  return url.toString();
};

certificateSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  
  // Remove sensitive fields
  delete obj.cloudinaryPublicId;
  delete obj.cloudinarySignature;
  delete obj.uploadedBy.ipAddress;
  delete obj.uploadedBy.userAgent;
  delete obj.verificationHash;
  delete obj.blockchainTxHash;
  delete obj.accessPermissions;
  
  // Add virtual fields
  obj.fileSizeFormatted = this.fileSizeFormatted;
  obj.isExpired = this.isExpired;
  obj.daysUntilExpiry = this.daysUntilExpiry;
  obj.cloudinaryThumbnailUrl = this.cloudinaryThumbnailUrl;
  obj.cloudinaryPreviewUrl = this.cloudinaryPreviewUrl;
  obj.formattedIssueDate = this.formattedIssueDate;
  
  return obj;
};

certificateSchema.methods.logAccess = async function(userId, action) {
  // This would typically log to a separate access log collection
  console.log(`Certificate ${this.certificateId} accessed by ${userId} for ${action} at ${new Date()}`);
  return true;
};

// ================== QUERY HELPERS ==================
certificateSchema.query.byStatus = function(status) {
  return this.where('status').equals(status);
};

certificateSchema.query.byCertificateType = function(type) {
  return this.where('certificateType').equals(type);
};

certificateSchema.query.byIssuingAuthority = function(authority) {
  return this.where('issuingAuthority').equals(authority);
};

certificateSchema.query.recent = function(days = 7) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return this.where('createdAt').gte(date);
};

certificateSchema.query.withThumbnail = function() {
  return this.select('+cloudinaryThumbnailUrl +cloudinaryPreviewUrl');
};

// ================== MODEL OPTIONS ==================
// FIXED: Changed 'obj' to 'ret' in transform functions
certificateSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.cloudinaryPublicId;
    delete ret.cloudinarySignature; // Fixed: changed from obj to ret
    return ret;
  }
});

certificateSchema.set('toObject', {
  virtuals: true,
  transform: function(doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.cloudinaryPublicId;
    delete ret.cloudinarySignature; // Fixed: changed from obj to ret
    return ret;
  }
});

export default mongoose.model('Certificate', certificateSchema);