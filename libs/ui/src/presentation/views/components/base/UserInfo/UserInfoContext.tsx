import { createContext, ReactNode, useContext } from 'react';
import { UserInfo } from '../../../../../domain';

const UserInfoContext = createContext<UserInfo | null>(null);

export type UserInfoProviderProps = {
  userInfo: UserInfo | null;
  children: ReactNode;
};

export const UserInfoProvider = ({
  userInfo,
  children,
}: UserInfoProviderProps) => (
  <UserInfoContext.Provider value={userInfo}>
    {children}
  </UserInfoContext.Provider>
);

export const useUserInfo = () => useContext(UserInfoContext);
