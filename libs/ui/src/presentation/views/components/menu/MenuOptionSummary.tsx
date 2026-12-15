import { Paragraph, XStack, YStack } from 'tamagui';
import { Option, OptionValue } from '../../../../domain/entities/Product';

export type MenuOptionSummaryOption = Pick<
  Option,
  'name' | 'showOnMenuCard'
> & {
  values: Pick<OptionValue, 'name'>[];
};

export type MenuOptionSummaryProps = {
  options: MenuOptionSummaryOption[];
  highlightedValueNames?: string[];
};

export const MENU_OPTION_SUMMARY_MAX_VALUES = 6;

export const getMenuCardOptions = <T extends MenuOptionSummaryOption>(
  options: T[]
): T[] =>
  options.filter((option) => option.showOnMenuCard && option.values.length > 0);

export const describeMenuCardOptions = (
  options: MenuOptionSummaryOption[]
): string =>
  getMenuCardOptions(options)
    .map(
      (option) =>
        `${option.name}: ${option.values.map((value) => value.name).join(', ')}`
    )
    .join('. ');

const ValuePill = ({
  label,
  isHighlighted,
}: {
  label: string;
  isHighlighted: boolean;
}) => (
  <XStack
    backgroundColor={isHighlighted ? '$blue5' : '$color4'}
    paddingHorizontal="$2"
    paddingVertical={2}
    borderRadius="$10"
    maxWidth="100%"
  >
    <Paragraph
      size="$2"
      color={isHighlighted ? '$blue11' : '$color11'}
      fontWeight={isHighlighted ? '600' : undefined}
      numberOfLines={1}
    >
      {label}
    </Paragraph>
  </XStack>
);

export const MenuOptionSummary = ({
  options,
  highlightedValueNames = [],
}: MenuOptionSummaryProps) => {
  const menuCardOptions = getMenuCardOptions(options);
  if (menuCardOptions.length === 0) {
    return null;
  }

  const highlighted = new Set(
    highlightedValueNames.map((name) => name.toLowerCase())
  );

  return (
    <YStack gap="$1.5">
      {menuCardOptions.map((option, optionIndex) => {
        const shownValues = option.values.slice(
          0,
          MENU_OPTION_SUMMARY_MAX_VALUES
        );
        const overflowCount = option.values.length - shownValues.length;

        return (
          <XStack
            key={`${optionIndex}-${option.name}`}
            flexWrap="wrap"
            alignItems="center"
            columnGap="$1"
            rowGap="$1"
          >
            <Paragraph size="$2" color="$color10" marginRight="$1">
              {option.name}
            </Paragraph>
            {shownValues.map((value, valueIndex) => (
              <ValuePill
                key={`${valueIndex}-${value.name}`}
                label={value.name}
                isHighlighted={highlighted.has(value.name.toLowerCase())}
              />
            ))}
            {overflowCount > 0 && (
              <ValuePill label={`+${overflowCount}`} isHighlighted={false} />
            )}
          </XStack>
        );
      })}
    </YStack>
  );
};
