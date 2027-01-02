CREATE TABLE `games` (
  `id`                  INT           NOT NULL AUTO_INCREMENT,
  `category_id`         INT           NOT NULL,
  `title`               VARCHAR(255)  NOT NULL,
  `description`         TEXT          NOT NULL,
  `image_url`           VARCHAR(2048) NULL,
  `min_players`         INT           NOT NULL,
  `max_players`         INT           NOT NULL,
  `min_playing_minutes` INT           NOT NULL,
  `max_playing_minutes` INT           NOT NULL,
  `min_age`             INT           NOT NULL,
  `complexity`          DECIMAL(2,1)  NOT NULL,
  `deleted_at`          DATETIME      NULL,
  `created_at`          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_games_category_id` (`category_id`),
  CONSTRAINT `fk_games_category` FOREIGN KEY (`category_id`) REFERENCES `game_categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
