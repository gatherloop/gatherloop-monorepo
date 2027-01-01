import {
  operationalHoursFind,
  operationalHoursUpdate,
} from '@gatherloop-pos/api-contract';
import { test, expect } from './fixtures';
import * as sel from './utils/selectors';

const SPECIAL_DATE = '2099-12-31';
const NOTE = `E2E special date ${Date.now()}`;

const findSpecialDate = async () =>
  (await operationalHoursFind()).data.specialDates.find(
    ({ date }) => date === SPECIAL_DATE
  );

const removeSpecialDate = async () => {
  const { weeklyHours, specialDates } = (await operationalHoursFind()).data;
  await operationalHoursUpdate({
    weeklyHours,
    specialDates: specialDates.filter(({ date }) => date !== SPECIAL_DATE),
  });
};

test.describe.serial('Operational hours', () => {
  let position: number;

  test.beforeAll(async () => {
    await removeSpecialDate();
    position = (await operationalHoursFind()).data.specialDates.length + 1;
  });

  test.afterAll(removeSpecialDate);

  test('should keep a special date with its own hours after a reload', async ({
    page,
  }) => {
    await page.goto('/operational-hours');
    await sel.operationalHoursForm.addSpecialDateButton(page).click();
    await sel.operationalHoursForm.dateInput(page, position).fill(SPECIAL_DATE);
    await sel.operationalHoursForm.noteInput(page, position).fill(NOTE);
    await sel.operationalHoursForm.openSwitch(page, position).click();
    await sel.operationalHoursForm.opensInput(page, position).fill('10:00');
    await sel.operationalHoursForm.closesInput(page, position).fill('15:00');
    await sel.operationalHoursForm.saveButton(page).click();
    await expect.poll(findSpecialDate).toEqual({
      date: SPECIAL_DATE,
      note: NOTE,
      isClosed: false,
      openTime: '10:00',
      closeTime: '15:00',
    });

    await page.reload();

    await expect(
      sel.operationalHoursForm.dateInput(page, position)
    ).toHaveValue(SPECIAL_DATE);
    await expect(
      sel.operationalHoursForm.noteInput(page, position)
    ).toHaveValue(NOTE);
    await expect(
      sel.operationalHoursForm.openSwitch(page, position)
    ).toBeChecked();
    await expect(
      sel.operationalHoursForm.opensInput(page, position)
    ).toHaveValue('10:00');
  });

  test('should remove the special date', async ({ page }) => {
    await page.goto('/operational-hours');
    await sel.operationalHoursForm.removeButton(page, position).click();
    await sel.operationalHoursForm.saveButton(page).click();

    await expect.poll(findSpecialDate).toBeUndefined();
  });
});
