import { match } from 'ts-pattern';
import { Profile } from '../entities';
import { ProfileRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  profile: Profile | null;
  errorMessage: string | null;
};

export type ProfileFindState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
) &
  Context;

export type ProfileFindAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; profile: Profile }
  | { type: 'FETCH_ERROR'; errorMessage: string };

export class ProfileFindUsecase extends Usecase<
  ProfileFindState,
  ProfileFindAction,
  undefined
> {
  params: undefined;
  repository: ProfileRepository;

  constructor(repository: ProfileRepository) {
    super();
    this.repository = repository;
  }

  getInitialState(): ProfileFindState {
    return { type: 'idle', profile: null, errorMessage: null };
  }

  getNextState(
    state: ProfileFindState,
    action: ProfileFindAction
  ): ProfileFindState {
    return match([state, action])
      .returnType<ProfileFindState>()
      .with([{ type: 'idle' }, { type: 'FETCH' }], ([state]) => ({
        ...state,
        type: 'loading',
      }))
      .with([{ type: 'error' }, { type: 'FETCH' }], ([state]) => ({
        ...state,
        type: 'loading',
      }))
      .with(
        [{ type: 'loading' }, { type: 'FETCH_SUCCESS' }],
        ([state, { profile }]) => ({
          ...state,
          type: 'loaded',
          profile,
          errorMessage: null,
        })
      )
      .with(
        [{ type: 'loading' }, { type: 'FETCH_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'error',
          errorMessage,
        })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: ProfileFindState,
    dispatch: (action: ProfileFindAction) => void
  ): void {
    match(state)
      .with({ type: 'idle' }, () => {
        dispatch({ type: 'FETCH' });
      })
      .with({ type: 'loading' }, () => {
        this.repository
          .fetchProfile()
          .then((profile) => dispatch({ type: 'FETCH_SUCCESS', profile }))
          .catch(() =>
            dispatch({
              type: 'FETCH_ERROR',
              errorMessage: 'Failed to fetch profile',
            })
          );
      })
      .otherwise(() => {
        // noop
      });
  }
}
