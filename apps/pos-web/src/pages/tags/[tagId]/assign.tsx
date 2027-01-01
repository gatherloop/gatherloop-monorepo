import {
  TagAssignment,
  TagAssignmentProps,
} from '@gatherloop-pos/ui/pos';
import { GetServerSideProps } from 'next';
import { withPageAccess } from '../../../utils/withPageAccess';

export const getServerSideProps: GetServerSideProps<
  TagAssignmentProps,
  { tagId: string }
> = withPageAccess('tag.assign', async (ctx) => {
  const tagId = parseInt(ctx.params?.tagId ?? '');

  return {
    props: { tagAssignmentParams: { tagId } },
  };
});

export default TagAssignment;
