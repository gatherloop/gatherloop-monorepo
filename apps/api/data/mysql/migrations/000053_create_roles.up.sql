CREATE TABLE `roles` (
  `id`             INT          NOT NULL AUTO_INCREMENT,
  `name`           VARCHAR(255) NOT NULL,
  `is_super_admin` BOOLEAN      NOT NULL DEFAULT FALSE,
  `created_at`     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `role_permissions` (
  `role_id`    INT         NOT NULL,
  `permission` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`role_id`, `permission`),
  CONSTRAINT `fk_role_permissions_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `roles` (`name`, `is_super_admin`) VALUES ('Super Admin', TRUE);

ALTER TABLE `users`
  ADD COLUMN `role_id` INT NULL AFTER `password`;

UPDATE `users` SET `role_id` = (SELECT `id` FROM `roles` WHERE `is_super_admin` = TRUE LIMIT 1);

ALTER TABLE `users`
  MODIFY COLUMN `role_id` INT NOT NULL,
  ADD CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);
