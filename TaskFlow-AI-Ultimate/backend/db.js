const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Fallback JSON DB path
const FALLBACK_DB_PATH = path.join(__dirname, 'db_fallback.json');

// Ensure fallback file exists
if (!fs.existsSync(FALLBACK_DB_PATH)) {
  fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify({
    users: [],
    tasks: [],
    workspaces: []
  }, null, 2));
}

let isUsingFallback = false;

// Initialize MongoDB connection
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri || mongoUri.trim() === '' || mongoUri === 'YOUR_MONGO_URI_HERE') {
    console.log('📦 Database: Using Offline Local JSON Fallback database (db_fallback.json).');
    isUsingFallback = true;
    return;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('🚀 Connected to MongoDB successfully.');
  } catch (error) {
    console.error('❌ MongoDB Connection failed:', error.message);
    console.log('⚠️ Falling back to Offline Local JSON database.');
    isUsingFallback = true;
  }
}

// ----------------------------------------------------
// MONGOOSE SCHEMA DEFINITIONS
// ----------------------------------------------------
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  badges: { type: [String], default: [] },
  streak: { type: Number, default: 0 },
  lastActiveDate: { type: String, default: '' },
  languages: { type: String, default: 'en' },
  theme: { type: String, default: 'cyber' },
  avatarUrl: { type: String, default: '' }
}, { timestamps: true });

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  notes: { type: String, default: '' },
  completed: { type: Boolean, default: false },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  category: { type: String, default: 'General' },
  dueDate: { type: String, default: '' },
  estimatedTime: { type: Number, default: 0 }, // in minutes
  spentTime: { type: Number, default: 0 }, // Pomodoro focus minutes
  riskScore: { type: String, default: 'Low' }, // Low/Medium/High AI calculated risk
  subtasks: [{
    id: { type: String },
    title: { type: String },
    completed: { type: Boolean, default: false }
  }],
  attachments: [{
    name: { type: String },
    url: { type: String }
  }],
  comments: [{
    user: { type: String },
    text: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],
  order: { type: Number, default: 0 },
  assignedTo: { type: String, default: '' }, // user id or email
  workspaceId: { type: String, default: '' }, // workspace reference
  recurring: { type: String, enum: ['none', 'daily', 'weekly', 'monthly'], default: 'none' },
  creatorId: { type: String, required: true }
}, { timestamps: true });

const WorkspaceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  creatorId: { type: String, required: true },
  members: [{
    userId: { type: String },
    username: { type: String },
    role: { type: String, enum: ['admin', 'member'], default: 'member' }
  }]
}, { timestamps: true });

const MongoUserModel = mongoose.model('User', UserSchema);
const MongoTaskModel = mongoose.model('Task', TaskSchema);
const MongoWorkspaceModel = mongoose.model('Workspace', WorkspaceSchema);

// ----------------------------------------------------
// LOCAL JSON DATABASE FALLBACK ENGINE
// ----------------------------------------------------
function readLocalDb() {
  try {
    const data = fs.readFileSync(FALLBACK_DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading local db file, resetting database:', err);
    const emptyDb = { users: [], tasks: [], workspaces: [] };
    fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(emptyDb, null, 2));
    return emptyDb;
  }
}

function writeLocalDb(data) {
  try {
    fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing to local db file:', err);
  }
}

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Mock Query Class to chain methods like Mongoose
class MockQuery {
  constructor(data = []) {
    this.data = data;
  }
  sort(sortObj) {
    // Basic sorting mock
    if (this.data.length > 0 && sortObj) {
      const key = Object.keys(sortObj)[0];
      const order = sortObj[key];
      this.data.sort((a, b) => {
        if (a[key] < b[key]) return order === 1 ? -1 : 1;
        if (a[key] > b[key]) return order === 1 ? 1 : -1;
        return 0;
      });
    }
    return this;
  }
  limit(num) {
    this.data = this.data.slice(0, num);
    return this;
  }
  // Return the result
  then(resolve) {
    return Promise.resolve(this.data).then(resolve);
  }
  catch(reject) {
    return Promise.resolve(this.data).catch(reject);
  }
}

// Mock Model factory
const createMockModel = (collectionName) => {
  return {
    find: (filter = {}) => {
      const db = readLocalDb();
      const list = db[collectionName] || [];
      const filtered = list.filter(item => {
        for (let key in filter) {
          if (filter[key] !== undefined) {
            // Check nested workspace, assignments or array memberships
            if (key === '$or') {
              return filter.$or.some(subFilter => {
                return Object.keys(subFilter).every(subKey => item[subKey] == subFilter[subKey]);
              });
            }
            if (item[key] != filter[key]) return false;
          }
        }
        return true;
      });
      return new MockQuery(filtered);
    },
    findOne: async (filter = {}) => {
      const db = readLocalDb();
      const list = db[collectionName] || [];
      const found = list.find(item => {
        for (let key in filter) {
          if (item[key] != filter[key]) return false;
        }
        return true;
      });
      return found || null;
    },
    findById: async (id) => {
      const db = readLocalDb();
      const list = db[collectionName] || [];
      const found = list.find(item => item._id === id || item.id === id);
      return found || null;
    },
    create: async (doc) => {
      const db = readLocalDb();
      const newDoc = {
        _id: generateId(),
        id: generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...doc
      };
      db[collectionName].push(newDoc);
      writeLocalDb(db);
      return newDoc;
    },
    findByIdAndUpdate: async (id, update, options = { new: true }) => {
      const db = readLocalDb();
      const list = db[collectionName] || [];
      const idx = list.findIndex(item => item._id === id || item.id === id);
      if (idx === -1) return null;

      // Extract set updates if mongoose-like $set or regular updates
      const fieldsToUpdate = update.$set ? update.$set : update;
      list[idx] = {
        ...list[idx],
        ...fieldsToUpdate,
        updatedAt: new Date().toISOString()
      };
      
      db[collectionName] = list;
      writeLocalDb(db);
      return list[idx];
    },
    findByIdAndDelete: async (id) => {
      const db = readLocalDb();
      const list = db[collectionName] || [];
      const found = list.find(item => item._id === id || item.id === id);
      if (!found) return null;
      db[collectionName] = list.filter(item => item._id !== id && item.id !== id);
      writeLocalDb(db);
      return found;
    },
    deleteMany: async (filter = {}) => {
      const db = readLocalDb();
      const list = db[collectionName] || [];
      const kept = list.filter(item => {
        for (let key in filter) {
          if (item[key] == filter[key]) return false;
        }
        return true;
      });
      db[collectionName] = kept;
      writeLocalDb(db);
      return { deletedCount: list.length - kept.length };
    },
    countDocuments: async (filter = {}) => {
      const db = readLocalDb();
      const list = db[collectionName] || [];
      const filtered = list.filter(item => {
        for (let key in filter) {
          if (item[key] != filter[key]) return false;
        }
        return true;
      });
      return filtered.length;
    }
  };
};

const MockUserModel = createMockModel('users');
const MockTaskModel = createMockModel('tasks');
const MockWorkspaceModel = createMockModel('workspaces');

// Define dynamic proxy wrappers to support load-time destructuring
const UserProxy = new Proxy({}, {
  get: (target, prop) => {
    const activeModel = isUsingFallback ? MockUserModel : MongoUserModel;
    const value = activeModel[prop];
    return typeof value === 'function' ? value.bind(activeModel) : value;
  }
});

const TaskProxy = new Proxy({}, {
  get: (target, prop) => {
    const activeModel = isUsingFallback ? MockTaskModel : MongoTaskModel;
    const value = activeModel[prop];
    return typeof value === 'function' ? value.bind(activeModel) : value;
  }
});

const WorkspaceProxy = new Proxy({}, {
  get: (target, prop) => {
    const activeModel = isUsingFallback ? MockWorkspaceModel : MongoWorkspaceModel;
    const value = activeModel[prop];
    return typeof value === 'function' ? value.bind(activeModel) : value;
  }
});

module.exports = {
  connectDB,
  isFallback: () => isUsingFallback,
  User: UserProxy,
  Task: TaskProxy,
  Workspace: WorkspaceProxy
};

