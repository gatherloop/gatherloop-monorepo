CREATE TEMPORARY TABLE `shared_variant_materials` AS
SELECT `single_rows`.`product_id`, `single_rows`.`material_id`, `single_rows`.`amount`
FROM (
    SELECT `variants`.`product_id`, `variant_materials`.`variant_id`, `variant_materials`.`material_id`, MIN(`variant_materials`.`amount`) AS `amount`
    FROM `variant_materials`
    JOIN `variants` ON `variants`.`id` = `variant_materials`.`variant_id` AND `variants`.`deleted_at` IS NULL
    GROUP BY `variants`.`product_id`, `variant_materials`.`variant_id`, `variant_materials`.`material_id`
    HAVING COUNT(*) = 1
) AS `single_rows`
JOIN (
    SELECT `product_id`, COUNT(*) AS `live_variant_count`
    FROM `variants`
    WHERE `deleted_at` IS NULL
    GROUP BY `product_id`
    HAVING COUNT(*) >= 2
) AS `live_variants` ON `live_variants`.`product_id` = `single_rows`.`product_id`
GROUP BY `single_rows`.`product_id`, `single_rows`.`material_id`, `single_rows`.`amount`, `live_variants`.`live_variant_count`
HAVING COUNT(*) = `live_variants`.`live_variant_count`;

INSERT IGNORE INTO `product_materials` (`product_id`, `material_id`, `amount`)
SELECT `product_id`, `material_id`, `amount` FROM `shared_variant_materials`;

DELETE `variant_materials`
FROM `variant_materials`
JOIN `variants` ON `variants`.`id` = `variant_materials`.`variant_id` AND `variants`.`deleted_at` IS NULL
JOIN `shared_variant_materials`
    ON `shared_variant_materials`.`product_id` = `variants`.`product_id`
    AND `shared_variant_materials`.`material_id` = `variant_materials`.`material_id`
JOIN `product_materials`
    ON `product_materials`.`product_id` = `shared_variant_materials`.`product_id`
    AND `product_materials`.`material_id` = `shared_variant_materials`.`material_id`
    AND `product_materials`.`amount` = `shared_variant_materials`.`amount`;

DROP TEMPORARY TABLE `shared_variant_materials`;
