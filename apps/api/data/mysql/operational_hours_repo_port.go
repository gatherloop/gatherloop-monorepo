package mysql

import (
	"apps/api/domain"
	"context"

	"gorm.io/gorm"
)

const operationalSettingsId = 1

func NewOperationalHoursRepoPort(db *gorm.DB) domain.OperationalHoursRepoPort {
	return Repository{db: db}
}

func (repo Repository) GetOperationalSchedule(ctx context.Context) (domain.OperationalSchedule, *domain.Error) {
	db := GetDbFromCtx(ctx, repo.db)

	var settings OperationalSettings
	if result := db.Table("operational_settings").Where("id = ?", operationalSettingsId).Take(&settings); result.Error != nil {
		return domain.OperationalSchedule{}, ToErrorCtx(ctx, result.Error, "GetOperationalSchedule")
	}

	var weeklyHours []OperationalWeeklyHours
	if result := db.Table("operational_weekly_hours").Order("weekday ASC").Find(&weeklyHours); result.Error != nil {
		return domain.OperationalSchedule{}, ToErrorCtx(ctx, result.Error, "GetOperationalSchedule")
	}

	var specialDates []OperationalSpecialDate
	if result := db.Table("operational_special_dates").Order("date ASC").Find(&specialDates); result.Error != nil {
		return domain.OperationalSchedule{}, ToErrorCtx(ctx, result.Error, "GetOperationalSchedule")
	}

	return ToOperationalScheduleDomain(settings, weeklyHours, specialDates), nil
}

func (repo Repository) ReplaceOperationalSchedule(ctx context.Context, schedule domain.OperationalSchedule) *domain.Error {
	db := GetDbFromCtx(ctx, repo.db)

	specialDates, err := ToOperationalSpecialDatesDB(schedule.SpecialDates)
	if err != nil {
		return &domain.Error{Type: domain.BadRequest, Message: err.Error()}
	}

	settings := OperationalSettings{Id: operationalSettingsId, Timezone: schedule.Timezone}
	if result := db.Table("operational_settings").Save(&settings); result.Error != nil {
		return ToErrorCtx(ctx, result.Error, "ReplaceOperationalSchedule")
	}

	if result := db.Table("operational_weekly_hours").Where("1 = 1").Delete(&OperationalWeeklyHours{}); result.Error != nil {
		return ToErrorCtx(ctx, result.Error, "ReplaceOperationalSchedule")
	}
	weeklyHours := ToOperationalWeeklyHoursDB(schedule.WeeklyHours)
	if result := db.Table("operational_weekly_hours").Create(&weeklyHours); result.Error != nil {
		return ToErrorCtx(ctx, result.Error, "ReplaceOperationalSchedule")
	}

	if result := db.Table("operational_special_dates").Where("1 = 1").Delete(&OperationalSpecialDate{}); result.Error != nil {
		return ToErrorCtx(ctx, result.Error, "ReplaceOperationalSchedule")
	}
	if len(specialDates) == 0 {
		return nil
	}
	result := db.Table("operational_special_dates").Create(&specialDates)
	return ToErrorCtx(ctx, result.Error, "ReplaceOperationalSchedule")
}
