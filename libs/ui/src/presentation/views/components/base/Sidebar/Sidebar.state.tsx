import { useEffect, useState } from 'react';
import { useRouter } from 'solito/router';
import {} from 'solito';
import { useMedia } from 'tamagui';
import { Platform } from 'react-native';
import { useUserInfo } from '../UserInfo';
import { getAccessibleItems } from './Sidebar.items';

export const useSidebarState = () => {
  const items = getAccessibleItems(useUserInfo());
  const media = useMedia();
  const isMobile = media.xs;

  const [isShown, setIsShown] = useState(!isMobile);

  const onToggleButtonPress = () => setIsShown((prev) => !prev);

  const router = useRouter();

  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);

  const onProfilePress = () => {
    setIsAccountMenuOpen(false);
    if (isMobile) setIsShown(false);
    router.push('/profile');
  };

  const [accordionValue, setAccordionValue] = useState<string>();
  const [currentPath, setCurrentPath] = useState<string>();

  useEffect(() => {
    if (Platform.OS === 'web') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentPath(window.location.pathname);
    }
  }, []);

  const [prevIsMobile, setPrevIsMobile] = useState(isMobile);
  if (isMobile !== prevIsMobile) {
    setPrevIsMobile(isMobile);
    setIsShown(!isMobile);
  }

  const [prevPath, setPrevPath] = useState(currentPath);
  if (currentPath !== prevPath) {
    setPrevPath(currentPath);

    const defaultItem = items.find(
      (item) =>
        item.path === currentPath ||
        item.subItems
          ?.map((subItem) => subItem.path)
          .includes(currentPath ?? '')
    );

    if (defaultItem) setAccordionValue(defaultItem.title);
  }

  return {
    isShown,
    onToggleButtonPress,
    router,
    items,
    accordionValue,
    setAccordionValue,
    currentPath,
    isMobile,
    isAccountMenuOpen,
    setIsAccountMenuOpen,
    onProfilePress,
  };
};
