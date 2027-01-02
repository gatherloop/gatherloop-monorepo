import {
  Cake,
  Clock,
  Dices,
  Gauge,
  Pencil,
  Trash,
  Users,
} from '@tamagui/lucide-icons';
import { XStackProps, YStack } from 'tamagui';
import { Game } from '../../../../domain';
import { ListItem } from '../base';

const formatRange = (min: number, max: number) =>
  min === max ? `${min}` : `${min}–${max}`;

const CoverPlaceholder = () => (
  <YStack
    width={60}
    height={60}
    borderRadius="$5"
    backgroundColor="$gray4"
    alignItems="center"
    justifyContent="center"
  >
    <Dices size="$2" color="$gray10" />
  </YStack>
);

export type GameListItemProps = {
  game: Game;
  onEditMenuPress?: () => void;
  onDeleteMenuPress?: () => void;
} & XStackProps;

export const GameListItem = ({
  game,
  onEditMenuPress,
  onDeleteMenuPress,
  ...xStackProps
}: GameListItemProps) => (
  <ListItem
    title={game.title}
    subtitle={game.category.name}
    thumbnailSrc={game.imageUrl ?? undefined}
    leading={game.imageUrl ? undefined : <CoverPlaceholder />}
    menus={[
      { title: 'Edit', icon: Pencil, onPress: onEditMenuPress },
      { title: 'Delete', icon: Trash, onPress: onDeleteMenuPress },
    ]}
    footerItems={[
      {
        label: 'Players',
        icon: Users,
        value: formatRange(game.minPlayers, game.maxPlayers),
      },
      {
        label: 'Playing time',
        icon: Clock,
        value: `${formatRange(
          game.minPlayingMinutes,
          game.maxPlayingMinutes
        )} min`,
      },
      { label: 'Age', icon: Cake, value: `${game.minAge}+` },
      {
        label: 'Complexity',
        icon: Gauge,
        value: `${game.complexity.toFixed(1)} / 5`,
      },
    ]}
    {...xStackProps}
  />
);
