import { useCallback } from 'react';
import { UserListUsecase } from '../../../domain';
import { useFocusEffect } from '../../../utils';
import { useUsecase } from './useUsecase';

export const useUserList = (usecase: UserListUsecase) => {
  const { state, dispatch } = useUsecase(usecase);

  useFocusEffect(
    useCallback(() => {
      dispatch({ type: 'FETCH' });
    }, [dispatch])
  );

  return {
    state,
    dispatch,
  };
};
