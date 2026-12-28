CREATE TABLE IF NOT EXISTS `product_materials` (
    `id`          INT      NOT NULL AUTO_INCREMENT,
    `product_id`  INT      NOT NULL,
    `material_id` INT      NOT NULL,
    `amount`      FLOAT    NOT NULL DEFAULT 0,
    `deleted_at`  DATETIME NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_product_materials_product_material` (`product_id`, `material_id`),
    KEY `idx_product_materials_material_id` (`material_id`),
    CONSTRAINT `fk_product_materials_product`  FOREIGN KEY (`product_id`)  REFERENCES `products`  (`id`),
    CONSTRAINT `fk_product_materials_material` FOREIGN KEY (`material_id`) REFERENCES `materials` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
