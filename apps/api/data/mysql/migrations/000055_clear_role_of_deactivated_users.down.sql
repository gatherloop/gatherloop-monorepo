UPDATE `users` SET `role_id` = (SELECT `id` FROM `roles` WHERE `is_super_admin` = TRUE LIMIT 1) WHERE `role_id` IS NULL AND `deleted_at` IS NOT NULL;

ALTER TABLE `users` DROP FOREIGN KEY `fk_users_role`;

ALTER TABLE `users`
  MODIFY COLUMN `role_id` INT NOT NULL,
  ADD CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);
