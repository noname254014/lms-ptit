/**
 * Classroom schema — an instructor-led cohort/semester using a Course
 * (docs/Math.md §3.1). A classroom owns its roster (StudentIdentity),
 * activation credentials, and class analytics. Reusing one course across
 * several classrooms is the intended pattern; the underlying course does
 * NOT need to be publicly published.
 */

import mongoose from 'mongoose';

const { Schema } = mongoose;

export const CLASSROOM_STATUSES = Object.freeze(['active', 'closed', 'archived']);

const classroomSchema = new Schema(
  {
    instructor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Instructor reference is required'],
      index: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title must be at most 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description must be at most 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: CLASSROOM_STATUSES,
        message: `Status must be one of: ${CLASSROOM_STATUSES.join(', ')}`,
      },
      default: 'active',
      index: true,
    },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    settings: {
      // Optional telemetry/consent toggles (docs/Math.md §10). Defaults
      // keep optional pointer/hover research telemetry OFF.
      optionalTelemetry: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true, versionKey: false },
  },
);

classroomSchema.index({ instructor: 1, createdAt: -1 });

export const CLASSROOM_STATUS_VALUES = CLASSROOM_STATUSES;
export const Classroom =
  mongoose.models.Classroom || mongoose.model('Classroom', classroomSchema);

export default Classroom;
