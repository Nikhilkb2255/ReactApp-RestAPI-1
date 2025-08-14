const { ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const generateExcel = require('../utils/excelGenerator');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_key';

const resolvers = {
  Query: {
    getStudents: async (_, __, { db, user }) => {
      if (!user || !['admin', 'teacher'].includes(user.role)) throw new Error('Unauthorized');
      const students = await db.collection('students').find().toArray();
      // map _id to id for GraphQL
      return students.map(s => ({ id: s._id.toString(), name: s.name, rollNumber: s.rollNumber }));
    },

    getStudentById: async (_, { id }, { db, user }) => {
      if (!user || !['admin', 'teacher'].includes(user.role)) throw new Error('Unauthorized');
      const student = await db.collection('students').findOne({ _id: new ObjectId(id) });
      if (!student) return null;
      return { id: student._id.toString(), name: student.name, rollNumber: student.rollNumber };
    },

    getMarks: async (_, { studentId }, { db, user }) => {
      if (!user || user.role !== 'teacher') throw new Error('Unauthorized');
      const record = await db.collection('marks').findOne({ studentId: new ObjectId(studentId) });
      return record ? record.marks : null;
    },

    getAllStudentsWithMarks: async (_, __, { db, user }) => {
      if (!user || user.role !== 'teacher') throw new Error('Unauthorized');
      const students = await db.collection('students').find().toArray();
      const studentsWithMarks = [];
      
      for (const student of students) {
        const markRecord = await db.collection('marks').findOne({ studentId: student._id });
        studentsWithMarks.push({
          id: student._id.toString(),
          name: student.name,
          rollNumber: student.rollNumber,
          marks: markRecord ? markRecord.marks : null
        });
      }
      
      return studentsWithMarks;
    },

    downloadAllMarksBase64: async (_, __, { db, user }) => {
      if (!user || user.role !== 'teacher') throw new Error('Unauthorized');
      
      // Get all students with their marks
      const students = await db.collection('students').find().toArray();
      const studentsWithMarks = [];
      
      for (const student of students) {
        const markRecord = await db.collection('marks').findOne({ studentId: student._id });
        studentsWithMarks.push({
          id: student._id.toString(),
          name: student.name,
          rollNumber: student.rollNumber,
          marks: markRecord ? markRecord.marks : null
        });
      }
      
      // Generate Excel with all students' marks
      const buffer = await generateExcel(studentsWithMarks, null, true);
      return buffer.toString('base64');
    }
  },

  Mutation: {
    register: async (_, { username, password, role }, { db }) => {
      const users = db.collection('users');
      const existing = await users.findOne({ username });
      if (existing) throw new Error('User already exists');
      
      const hashedPassword = await bcrypt.hash(password, 10);
      await users.insertOne({ username, password: hashedPassword, role });
      return 'User registered successfully';
    },    

    login: async (_, { username, password }, { db }) => {
      const users = db.collection('users');
      const user = await users.findOne({ username });
    
      if (!user) throw new Error('Invalid credentials');

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) throw new Error('Invalid credentials');
    
      const token = jwt.sign({ username, role: user.role }, JWT_SECRET, { expiresIn: '1h' });

      console.log("TOKEN:", token);
      return token;
    },
    
    addStudent: async (_, { name, rollNumber }, { db, user }) => {
      if (!user || user.role !== 'admin') throw new Error('Unauthorized');
      await db.collection('students').insertOne({ name, rollNumber });
      return 'Student added';
    },

    addMarks: async (_, { studentId, marks }, { db, user }) => {
      if (!user || user.role !== 'teacher') throw new Error('Unauthorized');
      await db.collection('marks').updateOne(
        { studentId: new ObjectId(studentId) },
        { $set: { marks } },
        { upsert: true }
      );
      return 'Marks saved';
    },

    downloadMarksBase64: async (_, { studentId }, { db, user }) => {
      if (!user || !['admin', 'teacher'].includes(user.role)) throw new Error('Unauthorized');
      const student = await db.collection('students').findOne({ _id: new ObjectId(studentId) });
      const markRecord = await db.collection('marks').findOne({ studentId: new ObjectId(studentId) });
      if (!student || !markRecord) throw new Error('Student or marks not found');
      const buffer = await generateExcel(student, markRecord.marks);
      return buffer.toString('base64');
    }
  }
};

module.exports = resolvers;
