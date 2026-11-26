import axios from 'axios';
import { prisma } from '../server/src/prisma.js';

const API_URL = `http://localhost:5000/api`;

async function runE2ETest() {
  console.log('====================================================');
  console.log('🚀 STARTING REALISTIC USER JOURNEY E2E TEST (19 STEPS)');
  console.log('====================================================\n');
  console.log(`[Target Server] running on ${API_URL}\n`);

  let studentAToken = '';
  let studentAId = '';
  let studentAUsername = '';

  let studentBToken = '';
  let studentBId = '';
  let studentBUsername = '';

  let exchangeRequestId = '';
  let conversationId = '';
  let sessionId = '';

  try {
    // Clean up any previous test accounts
    await prisma.user.deleteMany({
      where: {
        email: { in: ['studenta_test@skillswap.local', 'studentb_test@skillswap.local'] },
      },
    });

    // ----------------------------------------------------
    // STEP 1: Student A registers
    // ----------------------------------------------------
    console.log('▶ STEP 1: Student A registers...');
    const regARes = await axios.post(`${API_URL}/auth/register`, {
      fullName: 'Alice Walker',
      email: 'studenta_test@skillswap.local',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      location: 'San Francisco, CA',
      agreeTerms: true,
    });
    studentAToken = regARes.data.token;
    studentAId = regARes.data.user.id;
    studentAUsername = regARes.data.user.profile.username;
    console.log(`  ✓ Student A registered with ID: ${studentAId}, username: ${studentAUsername}`);

    // ----------------------------------------------------
    // STEP 2: Student A creates profile
    // ----------------------------------------------------
    console.log('▶ STEP 2: Student A sets up profile...');
    const profARes = await axios.put(
      `${API_URL}/users/profile`,
      {
        bio: 'Computer science major specializing in backend engineering and automation.',
        preferredFormat: 'ONLINE',
        availabilityDays: ['MONDAY', 'WEDNESDAY', 'SATURDAY'],
        availabilityTimes: ['EVENING'],
      },
      { headers: { Authorization: `Bearer ${studentAToken}` } }
    );
    console.log('  ✓ Student A profile updated with bio and preferences');

    // ----------------------------------------------------
    // STEP 3: Student A adds Python as teaching skill
    // ----------------------------------------------------
    console.log('▶ STEP 3: Student A adds Python as teaching skill...');
    const progCategory = await prisma.skillCategory.findFirst({
      where: { slug: 'programming-tech' },
    });
    const addSkillARes = await axios.post(
      `${API_URL}/skills/offered`,
      {
        name: 'Python',
        categoryId: progCategory!.id,
        proficiency: 'EXPERT',
        description: 'Writing backend scripts, APIs, and data parsing.',
        yearsExperience: 4,
      },
      { headers: { Authorization: `Bearer ${studentAToken}` } }
    );
    console.log(`  ✓ Student A added teaching skill: ${addSkillARes.data.skill.name}`);

    // ----------------------------------------------------
    // STEP 4: Student A adds Graphic Design as learning interest
    // ----------------------------------------------------
    console.log('▶ STEP 4: Student A adds Graphic Design as learning interest...');
    const designCategory = await prisma.skillCategory.findFirst({
      where: { slug: 'design-creative' },
    });
    const addWantedARes = await axios.post(
      `${API_URL}/skills/wanted`,
      {
        name: 'Graphic Design',
        categoryId: designCategory!.id,
        targetProficiency: 'INTERMEDIATE',
        learningGoals: 'Learn layout, typography, and visual branding.',
      },
      { headers: { Authorization: `Bearer ${studentAToken}` } }
    );
    console.log(`  ✓ Student A added learning interest: ${addWantedARes.data.skill.name}`);

    // ----------------------------------------------------
    // STEP 5: Student B registers
    // ----------------------------------------------------
    console.log('▶ STEP 5: Student B registers...');
    const regBRes = await axios.post(`${API_URL}/auth/register`, {
      fullName: 'Benjamin Hayes',
      email: 'studentb_test@skillswap.local',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      location: 'San Francisco, CA',
      agreeTerms: true,
    });
    studentBToken = regBRes.data.token;
    studentBId = regBRes.data.user.id;
    studentBUsername = regBRes.data.user.profile.username;
    console.log(`  ✓ Student B registered with ID: ${studentBId}, username: ${studentBUsername}`);

    // Set B profile
    await axios.put(
      `${API_URL}/users/profile`,
      {
        bio: 'Visual artist and UI designer looking to automate asset generation.',
        preferredFormat: 'ONLINE',
        availabilityDays: ['WEDNESDAY', 'SATURDAY'],
        availabilityTimes: ['EVENING'],
      },
      { headers: { Authorization: `Bearer ${studentBToken}` } }
    );

    // ----------------------------------------------------
    // STEP 6: Student B adds Graphic Design as teaching skill
    // ----------------------------------------------------
    console.log('▶ STEP 6: Student B adds Graphic Design as teaching skill...');
    const addSkillBRes = await axios.post(
      `${API_URL}/skills/offered`,
      {
        name: 'Graphic Design',
        categoryId: designCategory!.id,
        proficiency: 'EXPERT',
        description: 'Brand identity, color theory, and Figma layouts.',
        yearsExperience: 5,
      },
      { headers: { Authorization: `Bearer ${studentBToken}` } }
    );
    console.log(`  ✓ Student B added teaching skill: ${addSkillBRes.data.skill.name}`);

    // ----------------------------------------------------
    // STEP 7: Student B adds Python as learning interest
    // ----------------------------------------------------
    console.log('▶ STEP 7: Student B adds Python as learning interest...');
    const addWantedBRes = await axios.post(
      `${API_URL}/skills/wanted`,
      {
        name: 'Python',
        categoryId: progCategory!.id,
        targetProficiency: 'BEGINNER',
        learningGoals: 'Learn basic scripting to automate design export files.',
      },
      { headers: { Authorization: `Bearer ${studentBToken}` } }
    );
    console.log(`  ✓ Student B added learning interest: ${addWantedBRes.data.skill.name}`);

    // ----------------------------------------------------
    // STEP 8: Recommendation engine identifies reciprocal match
    // ----------------------------------------------------
    console.log('▶ STEP 8: Recommendation system identifies reciprocal match...');
    const recsRes = await axios.get(`${API_URL}/match/recommendations`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    const matchForA = recsRes.data.recommendations.find(
      (r: any) => r.userId === studentBId
    );

    if (!matchForA) {
      throw new Error('Student B was not found in Student A recommendations!');
    }
    if (!matchForA.isReciprocal) {
      throw new Error('Match between Student A and Student B should be marked reciprocal!');
    }
    console.log(`  ✓ Reciprocal match confirmed! Score: ${matchForA.compatibilityScore}%, Summary: "${matchForA.explanation.summary}"`);

    // ----------------------------------------------------
    // STEP 9: Student A views Student B's profile
    // ----------------------------------------------------
    console.log("▶ STEP 9: Student A views Student B's public profile...");
    const viewBRes = await axios.get(`${API_URL}/users/profile/${studentBUsername}`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    console.log(`  ✓ Viewed profile for ${viewBRes.data.profile.fullName}, offered: ${viewBRes.data.offeredSkills.map((s: any) => s.name).join(', ')}`);

    // ----------------------------------------------------
    // STEP 10: Student A sends exchange request
    // ----------------------------------------------------
    console.log('▶ STEP 10: Student A sends exchange request to Student B...');
    const reqRes = await axios.post(
      `${API_URL}/requests`,
      {
        receiverId: studentBId,
        offeredSkillName: 'Python',
        requestedSkillName: 'Graphic Design',
        message: 'Hi Benjamin! I would love to learn Graphic Design and can teach you Python scripting in exchange.',
      },
      { headers: { Authorization: `Bearer ${studentAToken}` } }
    );
    exchangeRequestId = reqRes.data.request.id;
    console.log(`  ✓ Exchange request created with ID: ${exchangeRequestId}, status: ${reqRes.data.request.status}`);

    // ----------------------------------------------------
    // STEP 11: Student B receives notification
    // ----------------------------------------------------
    console.log('▶ STEP 11: Student B checks notification center...');
    const notifBRes = await axios.get(`${API_URL}/notifications`, {
      headers: { Authorization: `Bearer ${studentBToken}` },
    });
    const requestNotif = notifBRes.data.notifications.find(
      (n: any) => n.type === 'REQUEST_RECEIVED'
    );
    if (!requestNotif) {
      throw new Error('Student B did not receive the exchange request notification!');
    }
    console.log(`  ✓ Student B received notification: "${requestNotif.title}" - ${requestNotif.message}`);

    // ----------------------------------------------------
    // STEP 12: Student B accepts the request
    // ----------------------------------------------------
    console.log('▶ STEP 12: Student B accepts the exchange request...');
    const acceptRes = await axios.post(
      `${API_URL}/requests/${exchangeRequestId}/accept`,
      {},
      { headers: { Authorization: `Bearer ${studentBToken}` } }
    );
    conversationId = acceptRes.data.conversationId;
    console.log(`  ✓ Request accepted! Conversation ID created: ${conversationId}`);

    // ----------------------------------------------------
    // STEP 13: Both users communicate privately
    // ----------------------------------------------------
    console.log('▶ STEP 13: Private messaging between Student A and Student B...');
    const msg1Res = await axios.post(
      `${API_URL}/messages/${conversationId}`,
      { content: 'Hi Benjamin, glad you accepted! When is a good time to meet?' },
      { headers: { Authorization: `Bearer ${studentAToken}` } }
    );

    const msg2Res = await axios.post(
      `${API_URL}/messages/${conversationId}`,
      { content: 'Hey Alice! Saturday at 6 PM works great for an online call.' },
      { headers: { Authorization: `Bearer ${studentBToken}` } }
    );

    const msgsListRes = await axios.get(`${API_URL}/messages/${conversationId}`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    if (msgsListRes.data.messages.length < 2) {
      throw new Error('Messages list did not contain sent messages!');
    }
    console.log(`  ✓ Message thread verified: ${msgsListRes.data.messages.length} messages in conversation.`);

    // ----------------------------------------------------
    // STEP 14: Student A proposes learning session
    // ----------------------------------------------------
    console.log('▶ STEP 14: Student A proposes learning session...');
    const sessRes = await axios.post(
      `${API_URL}/sessions`,
      {
        exchangeRequestId,
        skillName: 'Graphic Design',
        title: 'Foundations of Layout & Typography',
        description: 'First design session covering font pairing and spatial hierarchy.',
        date: '2026-11-21',
        startTime: '18:00',
        endTime: '19:00',
        meetingMethod: 'ONLINE',
        meetingLocation: 'https://meet.skillswap.local/room/alice-benjamin',
      },
      { headers: { Authorization: `Bearer ${studentAToken}` } }
    );
    sessionId = sessRes.data.session.id;
    console.log(`  ✓ Session proposed with ID: ${sessionId}, status: ${sessRes.data.session.status}`);

    // ----------------------------------------------------
    // STEP 15: Student B accepts the session
    // ----------------------------------------------------
    console.log('▶ STEP 15: Student B confirms the session...');
    const confirmSessRes = await axios.post(
      `${API_URL}/sessions/${sessionId}/accept`,
      {},
      { headers: { Authorization: `Bearer ${studentBToken}` } }
    );
    console.log(`  ✓ Session status updated to: ${confirmSessRes.data.session.status}`);

    // ----------------------------------------------------
    // STEP 16: Verify session in both dashboards
    // ----------------------------------------------------
    console.log('▶ STEP 16: Verifying session visibility in both user accounts...');
    const aSessions = await axios.get(`${API_URL}/sessions`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    const bSessions = await axios.get(`${API_URL}/sessions`, {
      headers: { Authorization: `Bearer ${studentBToken}` },
    });

    const foundInA = aSessions.data.sessions.some((s: any) => s.id === sessionId && s.status === 'CONFIRMED');
    const foundInB = bSessions.data.sessions.some((s: any) => s.id === sessionId && s.status === 'CONFIRMED');
    if (!foundInA || !foundInB) {
      throw new Error('Session is not confirmed in both accounts!');
    }
    console.log('  ✓ Confirmed session appears in both Student A and Student B lists');

    // ----------------------------------------------------
    // STEP 17: Both complete the exchange
    // ----------------------------------------------------
    console.log('▶ STEP 17: Marking the exchange as completed...');
    const completeRes = await axios.post(
      `${API_URL}/requests/${exchangeRequestId}/complete`,
      {},
      { headers: { Authorization: `Bearer ${studentAToken}` } }
    );
    console.log(`  ✓ Exchange marked as: ${completeRes.data.request.status}`);

    // ----------------------------------------------------
    // STEP 18: Both submit reviews
    // ----------------------------------------------------
    console.log('▶ STEP 18: Participants submit reviews and ratings...');
    await axios.post(
      `${API_URL}/reviews`,
      {
        exchangeRequestId,
        rating: 5,
        comment: 'Benjamin was a fantastic Graphic Design coach! Gave clear explanations and practical assignments.',
      },
      { headers: { Authorization: `Bearer ${studentAToken}` } }
    );

    await axios.post(
      `${API_URL}/reviews`,
      {
        exchangeRequestId,
        rating: 5,
        comment: 'Alice explained Python data structures and scripting so clearly. Highly recommend exchanging skills with her!',
      },
      { headers: { Authorization: `Bearer ${studentBToken}` } }
    );
    console.log('  ✓ Both reviews successfully submitted!');

    // ----------------------------------------------------
    // STEP 19: Updated ratings and completed exchange counts
    // ----------------------------------------------------
    console.log('▶ STEP 19: Verifying updated ratings and exchange counts on profiles...');
    const profileARes = await axios.get(`${API_URL}/users/profile/${studentAUsername}`);
    const profileBRes = await axios.get(`${API_URL}/users/profile/${studentBUsername}`);

    const aRating = profileARes.data.profile.averageRating;
    const aExchanges = profileARes.data.profile.completedExchanges;
    const bRating = profileBRes.data.profile.averageRating;
    const bExchanges = profileBRes.data.profile.completedExchanges;

    console.log(`  Student A Profile: Rating = ${aRating} / 5.0, Completed Swaps = ${aExchanges}`);
    console.log(`  Student B Profile: Rating = ${bRating} / 5.0, Completed Swaps = ${bExchanges}`);

    if (aRating !== 5 || aExchanges < 1 || bRating !== 5 || bExchanges < 1) {
      throw new Error('Profile ratings or exchange counts did not update accurately!');
    }
    console.log('  ✓ Ratings and completed exchange metrics verified on both profiles!');

    console.log('\n====================================================');
    console.log('🎉 ALL 19 STEPS OF THE USER JOURNEY COMPLETED & PASSED!');
    console.log('====================================================\n');
    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ E2E TEST FAILED:', error.response?.data || error.message || error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runE2ETest();
