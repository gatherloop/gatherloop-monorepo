package mysql_test

import (
	"apps/api/data/mysql"
	"apps/api/domain"
	"context"
	"testing"

	sqlmock "github.com/DATA-DOG/go-sqlmock"
	"github.com/stretchr/testify/require"
	gormmysql "gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func TestGameRepository_Update_WritesEmptyAndZeroValues(t *testing.T) {
	sqlDB, mock, err := sqlmock.New()
	require.NoError(t, err)
	t.Cleanup(func() { sqlDB.Close() })
	gormDB, err := gorm.Open(gormmysql.New(gormmysql.Config{Conn: sqlDB, SkipInitializeWithVersion: true}), &gorm.Config{})
	require.NoError(t, err)

	mock.ExpectBegin()
	mock.ExpectExec("UPDATE `games` SET `category_id`=\\?,`title`=\\?,`description`=\\?,`image_url`=\\?,`min_players`=\\?,`max_players`=\\?,`min_playing_minutes`=\\?,`max_playing_minutes`=\\?,`min_age`=\\?,`complexity`=\\? WHERE id = \\?").
		WithArgs(int64(2), "Coup", "", nil, 2, 6, 10, 15, 0, 1.4, int64(7)).
		WillReturnResult(sqlmock.NewResult(0, 1))
	mock.ExpectCommit()
	mock.ExpectQuery("SELECT \\* FROM `games`").
		WillReturnRows(sqlmock.NewRows([]string{"id", "category_id", "title"}).AddRow(7, 2, "Coup"))
	mock.ExpectQuery("SELECT \\* FROM `game_categories` WHERE `game_categories`.`id` = \\?").
		WithArgs(int64(2)).
		WillReturnRows(sqlmock.NewRows([]string{"id", "name"}).AddRow(2, "Adu Bohong"))

	game, updateErr := mysql.NewGameRepoPort(gormDB).UpdateGameById(context.Background(), domain.Game{
		CategoryId: 2, Title: "Coup", MinPlayers: 2, MaxPlayers: 6,
		MinPlayingMinutes: 10, MaxPlayingMinutes: 15, Complexity: 1.4,
	}, 7)

	require.Nil(t, updateErr)
	require.Equal(t, "Adu Bohong", game.Category.Name)
	require.NoError(t, mock.ExpectationsWereMet())
}
