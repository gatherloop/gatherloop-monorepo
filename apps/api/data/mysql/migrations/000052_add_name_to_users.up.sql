ALTER TABLE `users`
  ADD COLUMN `name` VARCHAR(255) NOT NULL DEFAULT '' AFTER `username`;

UPDATE `users` SET `name` = `username`;
