import { FirestoreRepository } from './repositories/firestoreRepo.js';
import { SqliteRepository } from './repositories/sqliteRepo.js';
let repoInstance = null;
function shouldUseFirestore() {
    const mode = (process.env.DB_PROVIDER || 'auto').trim().toLowerCase();
    if (mode === 'firestore')
        return true;
    if (mode === 'sqlite')
        return false;
    return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim() ||
        process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim() ||
        process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim());
}
export async function initRepository() {
    if (repoInstance)
        return repoInstance;
    if (shouldUseFirestore()) {
        const firestoreRepo = new FirestoreRepository();
        await firestoreRepo.init();
        repoInstance = firestoreRepo;
        console.log('[MentorCampus DB] Connected to Cloud Firestore.');
    }
    else {
        const sqliteRepo = new SqliteRepository();
        await sqliteRepo.init();
        repoInstance = sqliteRepo;
        console.log('[MentorCampus DB] Running on local SQLite fallback (set DB_PROVIDER=firestore + Firebase credentials in .env to switch to Cloud Firestore).');
    }
    return repoInstance;
}
export function getRepo() {
    if (!repoInstance) {
        throw new Error('Repository not initialized. Call initRepository() first.');
    }
    return repoInstance;
}
