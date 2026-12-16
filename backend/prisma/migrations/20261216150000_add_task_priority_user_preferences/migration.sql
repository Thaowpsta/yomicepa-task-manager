-- Add per-task priority. Existing rows get the default medium priority.
ALTER TABLE `tasks`
  ADD COLUMN `priority` ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL DEFAULT 'MEDIUM';

-- Persist display preferences on each user. Existing accounts default to English/light.
ALTER TABLE `users`
  ADD COLUMN `theme` ENUM('LIGHT', 'DARK') NOT NULL DEFAULT 'LIGHT',
  ADD COLUMN `language` ENUM('EN', 'AR') NOT NULL DEFAULT 'EN';
