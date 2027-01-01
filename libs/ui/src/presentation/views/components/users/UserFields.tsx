import { Field, InputText, Select } from '../base';

export type RoleSelectOption = {
  label: string;
  value: number;
};

export type UserFieldsProps = {
  roleSelectOptions: RoleSelectOption[];
};

export const UserFields = ({ roleSelectOptions }: UserFieldsProps) => (
  <>
    <Field name="name" label="Name">
      <InputText />
    </Field>
    <Field name="username" label="Username">
      <InputText autoCapitalize="none" autoCorrect={false} />
    </Field>
    <Field name="roleId" label="Role">
      <Select items={roleSelectOptions} />
    </Field>
  </>
);
