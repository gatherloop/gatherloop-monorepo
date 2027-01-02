CREATE TABLE `operational_settings` (
  `id`       TINYINT     NOT NULL,
  `timezone` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `operational_settings` (`id`, `timezone`) VALUES (1, 'Asia/Jakarta');
