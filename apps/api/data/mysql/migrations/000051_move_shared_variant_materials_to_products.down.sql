INSERT INTO `variant_materials` (`variant_id`, `material_id`, `amount`)
SELECT `variants`.`id`, `product_materials`.`material_id`, `product_materials`.`amount`
FROM `product_materials`
JOIN `variants` ON `variants`.`product_id` = `product_materials`.`product_id` AND `variants`.`deleted_at` IS NULL
WHERE NOT EXISTS (
    SELECT 1 FROM `variant_materials`
    WHERE `variant_materials`.`variant_id` = `variants`.`id`
    AND `variant_materials`.`material_id` = `product_materials`.`material_id`
);

DELETE FROM `product_materials`;
