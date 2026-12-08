import { useFormContext, useFormState } from 'react-hook-form';
import { Paragraph } from 'tamagui';

export type ErrorMessageProps = {
  name: string;
};

export const ErrorMessage = ({ name }: ErrorMessageProps) => {
  const { control, getFieldState } = useFormContext();
  const formState = useFormState({ control, name });
  const message = getFieldState(name, formState).error?.message;
  return message ? <Paragraph color="$red10">{message}</Paragraph> : null;
};
