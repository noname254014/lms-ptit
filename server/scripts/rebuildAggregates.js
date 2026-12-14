/**
 * Rebuild LearnerDailyAggregate materialized views from source records.
 * Usage: node scripts/rebuildAggregates.js [classroomId]
 * Requires MONGO_URI (uses server config/env.js).
 */
import mongoose from 'mongoose';
import env from '../config/env.js';
import { rebuildDailyAggregates } from '../utils/dailyAggregate.js';

const classroomId = process.argv[2] || null;

await mongoose.connect(env.MONGO_URI);
try {
  const n = await rebuildDailyAggregates(classroomId);
  console.log(
    `Rebuilt ${n} LearnerDailyAggregate rows${classroomId ? ` for classroom ${classroomId}` : ''}.`,
  );
} finally {
  await mongoose.disconnect();
}
