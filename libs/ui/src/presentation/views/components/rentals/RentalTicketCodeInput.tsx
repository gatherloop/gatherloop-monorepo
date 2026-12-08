import { forwardRef, useRef, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import {
  Button,
  Input,
  InputProps,
  ListItem,
  Paragraph,
  XStack,
  YGroup,
  YStack,
} from 'tamagui';
import { AlertCircle, CheckCircle, Pencil } from '@tamagui/lucide-icons';
import { Ticket } from '../../../../domain';
import { ErrorMessage, FieldWatch, InputText } from '../base';

const MAX_TICKET_SUGGESTIONS = 5;

const findTicketSuggestions = (tickets: Ticket[], query: string) => {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return [];
  return tickets
    .filter(
      (ticket) =>
        ticket.name.toLowerCase().includes(normalizedQuery) ||
        ticket.code.toLowerCase().includes(normalizedQuery)
    )
    .slice(0, MAX_TICKET_SUGGESTIONS);
};

const matchTicketCode = (tickets: Ticket[], code: string) => {
  const ticket = tickets.find((ticket) => ticket.code === code);
  const suggestions = ticket ? [] : findTicketSuggestions(tickets, code);
  return { ticket, suggestions };
};

export type RentalTicketCodeInputProps = {
  name: string;
  tickets: Ticket[];
  onFocus?: InputProps['onFocus'];
  onSubmitEditing?: InputProps['onSubmitEditing'];
};

export const RentalTicketCodeInput = forwardRef<
  Input,
  RentalTicketCodeInputProps
>(({ name, tickets, onFocus, onSubmitEditing }, ref) => {
  const form = useFormContext();
  const inputRef = useRef<Input | null>(null);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const selectTicket = (ticket: Ticket) => {
    form.setValue(name, ticket.code, { shouldValidate: true });
    inputRef.current?.blur();
  };

  return (
    <FieldWatch control={form.control} name={[name]}>
      {([code]) => {
        const { ticket, suggestions } = matchTicketCode(tickets, code ?? '');

        if (ticket && !isInputFocused) {
          return (
            <XStack alignItems="center" justifyContent="space-between" gap="$2">
              <XStack alignItems="center" gap="$2" flex={1}>
                <CheckCircle size="$1" color="$green10" />
                <Paragraph color="$green10">{ticket.name}</Paragraph>
              </XStack>
              <Button
                size="$3"
                icon={Pencil}
                onPress={() => setIsInputFocused(true)}
              >
                Edit
              </Button>
            </XStack>
          );
        }

        const isSuggestionsShown = isInputFocused && suggestions.length > 0;

        return (
          <YStack gap="$3">
            <YStack position="relative" zIndex={1}>
              <InputText
                name={name}
                placeholder="Code"
                flex={1}
                autoFocus={isInputFocused}
                ref={(element) => {
                  inputRef.current = element;
                  if (typeof ref === 'function') ref(element);
                  else if (ref) ref.current = element;
                }}
                onFocus={(event) => {
                  setIsInputFocused(true);
                  onFocus?.(event);
                }}
                onBlur={() => setIsInputFocused(false)}
                onSubmitEditing={onSubmitEditing}
              />
              {isSuggestionsShown && (
                <YGroup
                  bordered
                  size="$3"
                  position="absolute"
                  top="100%"
                  left={0}
                  right={0}
                  marginTop="$1"
                  backgroundColor="$background"
                  elevation="$4"
                >
                  {suggestions.map((suggestion) => (
                    <YGroup.Item key={suggestion.id}>
                      <ListItem
                        hoverTheme
                        pressTheme
                        title={suggestion.name}
                        subTitle={suggestion.code}
                        onPressIn={() => selectTicket(suggestion)}
                      />
                    </YGroup.Item>
                  ))}
                </YGroup>
              )}
            </YStack>
            {ticket && (
              <XStack alignItems="center" gap="$2">
                <CheckCircle size="$1" color="$green10" />
                <Paragraph color="$green10">→ {ticket.name}</Paragraph>
              </XStack>
            )}
            {!ticket && code && !isSuggestionsShown && (
              <XStack alignItems="center" gap="$2">
                <AlertCircle size="$1" color="$yellow10" />
                <Paragraph color="$yellow10">Unregistered card</Paragraph>
              </XStack>
            )}
            <ErrorMessage name={name} />
          </YStack>
        );
      }}
    </FieldWatch>
  );
});
