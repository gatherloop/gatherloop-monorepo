import { useCallback } from 'react';
import { RoleListUsecase } from '../../../domain';
import { useFocusEffect } from '../../../utils';
import { useUsecase } from './useUsecase';

export const useRoleList = (usecase: RoleListUsecase) => {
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
