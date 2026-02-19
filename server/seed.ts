import { storage } from "./storage";

async function seed() {
  const existingWeeks = await storage.getWeeks();
  if (existingWeeks.length > 0) {
    console.log("Database already seeded");
    process.exit(0);
  }

  console.log("Seeding database...");

  // Week 1
  const week1 = await storage.createWeek({ weekNumber: 1 });
  
  // Week 1 Start Meeting
  const startMeeting = await storage.createMeeting({
    weekId: week1.id,
    type: 'START',
    date: new Date('2024-03-04'),
    status: 'Starting the internship, excited to learn!',
    weeklyPlanSummary: 'Focus on setting up the dev environment and understanding the codebase.',
  });

  await storage.createQaItem({
    meetingId: startMeeting.id,
    type: 'SUPERVISOR',
    question: 'Do you have access to the repo?',
    answer: 'Yes, just cloned it.'
  });

  await storage.createTask({
    meetingId: startMeeting.id,
    title: 'Install dependencies',
    priority: 'high',
    done: true
  });
  
  await storage.createTask({
    meetingId: startMeeting.id,
    title: 'Read documentation',
    priority: 'medium',
    done: false
  });

  // Week 1 End Meeting
  const endMeeting = await storage.createMeeting({
    weekId: week1.id,
    type: 'END',
    date: new Date('2024-03-08'),
    status: 'Environment set up, started on first ticket.',
    reviewSuccess: 'Got the app running locally.',
    reviewObstacles: 'Had some issues with node version, but fixed it.',
    nextWeekActions: 'Start implementing the login feature.'
  });

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
