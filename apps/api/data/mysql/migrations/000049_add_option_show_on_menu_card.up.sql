ALTER TABLE `options`
  ADD COLUMN `show_on_menu_card` TINYINT(1) NOT NULL DEFAULT 0 AFTER `name`;
