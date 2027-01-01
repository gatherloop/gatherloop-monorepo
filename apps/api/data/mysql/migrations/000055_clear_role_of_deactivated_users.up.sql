ALTER TABLE `users` DROP FOREIGN KEY `fk_users_role`;

ALTER TABLE `users`
  MODIFY COLUMN `role_id` INT NULL,
  ADD CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE SET NULL;
