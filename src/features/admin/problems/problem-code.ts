/**
 * The backend's `PROBLEM_CODE_PATTERN` (libs/database problem schema): lowercase letters, digits
 * and underscore, 1 to 32.
 */
export const PROBLEM_CODE_PATTERN = /^[a-z0-9_]{1,32}$/;
export const PROBLEM_CODE_MAX = 32;
