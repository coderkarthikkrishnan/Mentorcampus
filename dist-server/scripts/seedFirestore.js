import 'dotenv/config';
import { FirestoreRepository } from '../repositories/firestoreRepo.js';
async function main() {
    console.log('Seeding MentorCampus data into Cloud Firestore...');
    const repo = new FirestoreRepository();
    await repo.init();
    await repo.seedContent(true);
    const dashboard = await repo.getAdminDashboard();
    console.log(`Done! Seeded ${dashboard.mentors.length} mentors, ${dashboard.applications.length} applications, ` +
        `${dashboard.sessions.length} sessions, ${dashboard.sessionFormats.length} formats, ` +
        `${dashboard.testimonials.length} testimonials, and ${dashboard.admins.length} admin account(s).`);
}
main().catch((err) => {
    console.error('Firestore seed failed:', err);
    process.exit(1);
});
