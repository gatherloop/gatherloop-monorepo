import { useCallback } from 'react';
import { GameListUsecase } from '../../../domain';
import { useUsecase } from './useUsecase';
import { useFocusEffect } from '../../../utils';

export const useGameList = (usecase: GameListUsecase) => {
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
