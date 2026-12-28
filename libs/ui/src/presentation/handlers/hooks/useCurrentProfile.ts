import { ProfileFindUsecase } from '../../../domain';
import { useUsecase } from './useUsecase';

export const useCurrentProfile = (usecase: ProfileFindUsecase) => {
  const { state } = useUsecase(usecase);
  return state.profile;
};
