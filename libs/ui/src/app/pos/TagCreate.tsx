import {
  ApiAuthRepository,
  ApiTagRepository,
  ApiProfileRepository,
} from '../../data';
import {
  AuthLogoutUsecase,
  TagCreateUsecase,
  ProfileFindUsecase,
} from '../../domain';
import { TagCreateHandler } from '../../presentation';
import { QueryClient } from '@tanstack/react-query';

export function TagCreate() {
  const client = new QueryClient();
  const tagRepository = new ApiTagRepository(client);
  const authRepository = new ApiAuthRepository();

  const tagCreateUsecase = new TagCreateUsecase(tagRepository);
  const authLogoutUsecase = new AuthLogoutUsecase(authRepository);
  const profileFindUsecase = new ProfileFindUsecase(
    new ApiProfileRepository(client)
  );

  return (
    <TagCreateHandler
      authLogoutUsecase={authLogoutUsecase}
      profileFindUsecase={profileFindUsecase}
      tagCreateUsecase={tagCreateUsecase}
    />
  );
}
