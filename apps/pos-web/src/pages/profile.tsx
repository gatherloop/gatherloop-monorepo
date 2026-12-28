import { ApiProfileRepository } from '@gatherloop-pos/ui';
import { ProfileUpdate, ProfileUpdateProps } from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { QueryClient } from '@tanstack/react-query';

export const getServerSideProps: GetServerSideProps<
  ProfileUpdateProps
> = async (ctx) => {
  const isLoggedIn = ctx.req.headers.cookie?.includes('Authorization');
  if (!isLoggedIn) {
    return {
      redirect: {
        destination: `/auth/login?redirect_to=${encodeURIComponent(ctx.resolvedUrl)}`,
        permanent: false,
      },
    };
  }

  const client = new QueryClient();
  const profileRepository = new ApiProfileRepository(client);

  const profile = await profileRepository.fetchProfile({
    headers: { Cookie: ctx.req.headers.cookie },
  });

  return { props: { profileUpdateParams: { profile } } };
};

export default ProfileUpdate;
