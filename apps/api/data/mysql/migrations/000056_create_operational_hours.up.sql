CREATE TABLE `operational_weekly_hours` (
  `weekday`    TINYINT NOT NULL,
  `is_closed`  BOOLEAN NOT NULL DEFAULT FALSE,
  `open_time`  CHAR(5) NOT NULL,
  `close_time` CHAR(5) NOT NULL,
  PRIMARY KEY (`weekday`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `operational_weekly_hours` (`weekday`, `is_closed`, `open_time`, `close_time`) VALUES
  (0, FALSE, '00:00', '24:00'),
  (1, FALSE, '00:00', '24:00'),
  (2, FALSE, '00:00', '24:00'),
  (3, FALSE, '00:00', '24:00'),
  (4, FALSE, '00:00', '24:00'),
  (5, FALSE, '00:00', '24:00'),
  (6, FALSE, '00:00', '24:00');

CREATE TABLE `operational_special_dates` (
  `date`       DATE         NOT NULL,
  `is_closed`  BOOLEAN      NOT NULL DEFAULT FALSE,
  `open_time`  CHAR(5)      NOT NULL,
  `close_time` CHAR(5)      NOT NULL,
  `note`       VARCHAR(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
