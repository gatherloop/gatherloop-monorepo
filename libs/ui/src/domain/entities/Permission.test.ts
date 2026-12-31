import { readFileSync } from 'fs';
import { join } from 'path';
import { allPermissions } from './Permission';

describe('permissionModules', () => {
  it('lists exactly the permissions of the API contract', () => {
    const contract = readFileSync(
      join(__dirname, '../../../../api-contract/src/api.yaml'),
      'utf-8'
    );
    const [, enumBlock] =
      contract.match(
        /\n {4}Permission:\n {6}type: string\n {6}enum:\n((?: {8}- .+\n)+)/
      ) ?? [];
    const contractPermissions = enumBlock
      .trim()
      .split('\n')
      .map((line) => line.replace('- ', '').trim());

    expect([...allPermissions].sort()).toEqual(contractPermissions.sort());
  });
});
