import { ApiProfileRepository } from '@gatherloop-pos/ui';
import { ProfileUpdate, ProfileUpdateProps } from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { withPageAccess } from '../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  ProfileUpdateProps
> = withPageAccess(null, async (ctx) => {
  const client = new QueryClient();
  const profileRepository = new ApiProfileRepository(client);

  const profile = await profileRepository.fetchProfile({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return { props: { profileUpdateParams: { profile } } };
});

export default ProfileUpdate;
