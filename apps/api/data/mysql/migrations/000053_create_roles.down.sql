ALTER TABLE `users`
  DROP FOREIGN KEY `fk_users_role`;

ALTER TABLE `users`
  DROP COLUMN `role_id`;

DROP TABLE `role_permissions`;

DROP TABLE `roles`;
