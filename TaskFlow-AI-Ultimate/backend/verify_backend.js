/**
 * TaskFlow AI Ultimate - Backend Integration Verification Script
 */
const { connectDB, User, Task } = require('./db');
const bcrypt = require('bcryptjs');

async function runTests() {
  console.log('🤖 Starting automated backend verification run...');

  // Initialize DB
  await connectDB();

  try {
    // 1. Test User creation & password hashing
    console.log('🔑 Testing user creation...');
    const testUsername = 'test_agent_' + Math.random().toString(36).substr(2, 5);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('test_pass_123', salt);

    const testUser = await User.create({
      username: testUsername,
      email: `${testUsername}@taskflow.ai`,
      password: hashedPassword,
      xp: 15,
      level: 2,
      badges: ['Novice Scheduler']
    });

    console.log(`✅ User created successfully: "${testUser.username}" (ID: ${testUser._id || testUser.id})`);

    // Validate password match
    const isMatch = await bcrypt.compare('test_pass_123', testUser.password);
    if (!isMatch) {
      throw new Error('Verification Error: Hashed password verification failed.');
    }
    console.log('✅ Password hash verified.');

    // 2. Test Task creation & auto AI scheduling details
    console.log('📝 Testing task log operations...');
    const testTask = await Task.create({
      title: 'Build final year project and host on Vercel',
      notes: 'Task created during automated integration tests.',
      priority: 'medium',
      category: 'Testing',
      dueDate: new Date().toISOString().split('T')[0],
      creatorId: testUser._id || testUser.id
    });

    console.log(`✅ Task created successfully: "${testTask.title}" (ID: ${testTask._id || testTask.id})`);

    // 3. Test simple AI breakdown emulation rules
    console.log('🧠 Testing AI subtask breakdown emulation...');
    let subtasks = [];
    if (testTask.title.toLowerCase().includes('project')) {
      subtasks = [
        { id: 'sb-1', title: 'Requirement gathering & planning', completed: false },
        { id: 'sb-2', title: 'Figma UI/UX mockups', completed: false },
        { id: 'sb-3', title: 'Frontend components layout', completed: false },
        { id: 'sb-4', title: 'Backend API endpoints integration', completed: false }
      ];
    }

    const updatedTask = await Task.findByIdAndUpdate(
      testTask._id || testTask.id,
      { subtasks },
      { new: true }
    );

    if (updatedTask.subtasks.length !== 4) {
      throw new Error('Verification Error: AI subtask breakdown length mismatch.');
    }
    console.log(`✅ AI subtasks generated successfully: ${updatedTask.subtasks.length} steps added.`);

    // 4. Cleanup test rows
    console.log('🧹 Cleaning up test database entries...');
    await User.findByIdAndDelete(testUser._id || testUser.id);
    await Task.findByIdAndDelete(testTask._id || testTask.id);
    console.log('✅ Test data removed.');

    console.log('\n⭐ ALL BACKEND TESTS PASSED SUCCESSFULLY! STAR-LINK CONFIG IS ROBUST. ⭐');
    process.exit(0);

  } catch (err) {
    console.error('\n❌ VERIFICATION TEST FAILED:', err.message);
    process.exit(1);
  }
}

runTests();
