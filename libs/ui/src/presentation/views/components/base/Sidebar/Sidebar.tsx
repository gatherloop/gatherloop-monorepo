import {
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  CircleUserRound,
  LogOut,
  User,
} from '@tamagui/lucide-icons';
import {
  Accordion,
  Button,
  H5,
  ListItem,
  Paragraph,
  Popover,
  Square,
  XStack,
  YGroup,
  YStack,
} from 'tamagui';
import { useSidebarState } from './Sidebar.state';
import { Link } from 'solito/link';
import { Profile } from '../../../../../domain';

export type SidebarProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
};

export const Sidebar = (props: SidebarProps) => {
  const {
    isShown,
    onToggleButtonPress,
    router,
    items,
    accordionValue,
    setAccordionValue,
    currentPath,
    isAccountMenuOpen,
    setIsAccountMenuOpen,
    onProfilePress,
  } = useSidebarState();

  return (
    <>
      {isShown && (
        <YStack
          display="none"
          $xs={{ display: 'flex' }}
          position="absolute"
          top={0}
          bottom={0}
          left={0}
          right={0}
          zIndex="$4"
          backgroundColor="rgba(0,0,0,0.5)"
          onPress={onToggleButtonPress}
        />
      )}

      <YGroup
        width={200}
        $xs={{ position: 'absolute', top: 0, bottom: 0, zIndex: '$5' }}
        elevation="$1"
        backgroundColor="$gray3"
        borderRadius="$0"
        marginLeft={isShown ? 0 : -200}
        animation="fast"
      >
        <YStack flex={1} justifyContent="space-between">
          <YStack gap="$3">
            <XStack padding="$3" paddingBottom="$0">
              <H5>Gatherloop POS</H5>
            </XStack>

            <Accordion
              overflow="hidden"
              type="single"
              value={accordionValue}
              onValueChange={setAccordionValue}
            >
              {items.map((item) => (
                <Accordion.Item value={item.title} key={item.title}>
                  <Accordion.Trigger
                    flexDirection="row"
                    justifyContent="space-between"
                    backgroundColor={'$gray3'}
                    onPress={(event) => {
                      if (item.path) {
                        event.preventDefault();
                        router.push(item.path);
                      }
                    }}
                  >
                    {({ open }: { open: boolean }) => (
                      <>
                        <XStack gap="$3">
                          <item.icon size="$1" />
                          <Paragraph>{item.title}</Paragraph>
                        </XStack>
                        {item.subItems && (
                          <Square
                            animation="quick"
                            rotate={open ? '180deg' : '0deg'}
                          >
                            <ChevronDown size="$1" />
                          </Square>
                        )}
                      </>
                    )}
                  </Accordion.Trigger>

                  {item.subItems && (
                    <Accordion.HeightAnimator animation="medium">
                      <Accordion.Content
                        animation="medium"
                        exitStyle={{ opacity: 0 }}
                        backgroundColor="$gray3"
                      >
                        {item.subItems.map((subItem, index) => (
                          <YGroup.Item key={index}>
                            <Link href={subItem.path}>
                              <ListItem
                                backgroundColor={
                                  subItem.path === currentPath
                                    ? undefined
                                    : '$colorTransparent'
                                }
                                hoverTheme
                                size="$4"
                                cursor="pointer"
                                borderRadius="$3"
                              >
                                {subItem.title}
                              </ListItem>
                            </Link>
                          </YGroup.Item>
                        ))}
                      </Accordion.Content>
                    </Accordion.HeightAnimator>
                  )}
                </Accordion.Item>
              ))}
            </Accordion>
          </YStack>

          <XStack padding="$3" paddingTop="$0">
            <Popover
              open={isAccountMenuOpen}
              onOpenChange={setIsAccountMenuOpen}
              placement="top-start"
              allowFlip
              stayInFrame
              offset={10}
            >
              <Popover.Trigger asChild>
                <Button
                  icon={<CircleUserRound size="$2" />}
                  circular
                  chromeless
                  accessibilityLabel="Account menu"
                />
              </Popover.Trigger>

              <Popover.Content
                padding="$1"
                borderWidth={1}
                borderColor="$borderColor"
                width={200}
                enterStyle={{ y: 10, opacity: 0 }}
                exitStyle={{ y: 10, opacity: 0 }}
                elevate
                animation={['quick', { opacity: { overshootClamping: true } }]}
              >
                <YGroup width="100%">
                  {props.currentProfile && (
                    <YStack
                      paddingHorizontal="$3"
                      paddingVertical="$2"
                      borderBottomWidth={1}
                      borderBottomColor="$borderColor"
                    >
                      <Paragraph fontWeight="bold" numberOfLines={1}>
                        {props.currentProfile.name}
                      </Paragraph>
                      <Paragraph size="$2" color="$gray10" numberOfLines={1}>
                        {props.currentProfile.username}
                      </Paragraph>
                    </YStack>
                  )}
                  <YGroup.Item>
                    <ListItem
                      icon={User}
                      hoverTheme
                      cursor="pointer"
                      onPress={onProfilePress}
                    >
                      Profile
                    </ListItem>
                  </YGroup.Item>
                  <YGroup.Item>
                    <ListItem
                      icon={LogOut}
                      hoverTheme
                      cursor="pointer"
                      onPress={() => {
                        setIsAccountMenuOpen(false);
                        props.onLogoutPress();
                      }}
                    >
                      Logout
                    </ListItem>
                  </YGroup.Item>
                </YGroup>
              </Popover.Content>
            </Popover>
          </XStack>
        </YStack>
      </YGroup>

      <Button
        icon={isShown ? ChevronsLeft : ChevronsRight}
        onPress={onToggleButtonPress}
        position="absolute"
        left={isShown ? 200 : 0}
        zIndex={999}
        animation="fast"
        size="$3"
        borderTopLeftRadius="$0"
        borderBottomLeftRadius="$0"
        bottom="$20"
        borderWidth="$0"
        theme="blue"
      ></Button>
    </>
  );
};
