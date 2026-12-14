/**
 * Validation chains for `POST /api/courses/:id/youtube/preview` and
 * `POST /api/courses/:id/youtube/import`.
 *
 * URL shape is intentionally NOT validated here — `parseYouTubeInput`
 * in the controller does host + ID allowlist checking and throws a
 * domain error the error middleware translates to 400.
 */

import { body } from 'express-validator';


const MAX_URL_LENGTH = 500;
const MAX_IMPORT_ITEMS = 200;
const VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

export const youtubePreviewValidator = [
  body('url')
    .isString()
    .withMessage('url must be a string.')
    .bail()
    .trim()
    .isLength({ min: 1, max: MAX_URL_LENGTH })
    .withMessage(`url must be 1-${MAX_URL_LENGTH} characters.`),
];

export const youtubeImportValidator = [
  body('sectionId')
    .isMongoId()
    .withMessage('Invalid sectionId format.'),
  body('url')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('url must be a string.')
    .bail()
    .trim()
    .isLength({ max: MAX_URL_LENGTH })
    .withMessage(`url must be at most ${MAX_URL_LENGTH} characters.`),
  body('items')
    .optional()
    .isArray({ max: MAX_IMPORT_ITEMS })
    .withMessage(`items must be an array of at most ${MAX_IMPORT_ITEMS} entries.`),
  body('items.*.videoId')
    .if(body('items').exists())
    .isString()
    .withMessage('Each item requires a videoId string.')
    .bail()
    .matches(VIDEO_ID_REGEX)
    .withMessage('Each item videoId must be an 11-character YouTube video ID.'),
  body('items.*.title')
    .optional({ nullable: true })
    .isString()
    .withMessage('item title must be a string.')
    .bail()
    .trim()
    .isLength({ max: 200 })
    .withMessage('item title must be at most 200 characters.'),
  body('items.*.playlistItemId')
    .optional({ nullable: true })
    .isString()
    .withMessage('item playlistItemId must be a string.')
    .bail()
    .isLength({ max: 100 })
    .withMessage('item playlistItemId must be at most 100 characters.'),
  body('items.*.duration')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('item duration must be a non-negative number of seconds.')
    .bail()
    .toFloat(),
  body('isFreePreview')
    .optional()
    .isBoolean()
    .withMessage('isFreePreview must be a boolean.')
    .bail()
    .toBoolean(),
];

export const youtubeSyncValidator = [
  body('url')
    .isString()
    .withMessage('url must be a string.')
    .bail()
    .trim()
    .isLength({ min: 1, max: MAX_URL_LENGTH })
    .withMessage(`url must be 1-${MAX_URL_LENGTH} characters.`),
  body('sectionId')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Invalid sectionId format.'),
  body('appendNew')
    .optional()
    .isBoolean()
    .withMessage('appendNew must be a boolean.')
    .bail()
    .toBoolean(),
];

export default {
  youtubePreviewValidator,
  youtubeImportValidator,
  youtubeSyncValidator,
};
