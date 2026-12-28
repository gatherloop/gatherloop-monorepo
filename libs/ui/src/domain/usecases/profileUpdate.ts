import { match } from 'ts-pattern';
import { Profile, ProfileForm } from '../entities';
import { ProfileRepository } from '../repositories';
import { Usecase } from './IUsecase';

type Context = {
  errorMessage: string | null;
  values: ProfileForm;
  profile: Profile | null;
};

export type ProfileUpdateState = (
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'loaded' }
  | { type: 'error' }
  | { type: 'submitting' }
  | { type: 'submitSuccess' }
  | { type: 'submitError' }
) &
  Context;

export type ProfileUpdateAction =
  | { type: 'FETCH' }
  | { type: 'FETCH_SUCCESS'; profile: Profile }
  | { type: 'FETCH_ERROR'; errorMessage: string }
  | { type: 'SUBMIT'; values: ProfileForm }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errorMessage: string }
  | { type: 'SUBMIT_CANCEL' }
  | { type: 'SUBMIT_RESET' };

export type ProfileUpdateParams = {
  profile: Profile | null;
};

export class ProfileUpdateUsecase extends Usecase<
  ProfileUpdateState,
  ProfileUpdateAction,
  ProfileUpdateParams
> {
  params: ProfileUpdateParams;
  repository: ProfileRepository;

  constructor(repository: ProfileRepository, params: ProfileUpdateParams) {
    super();
    this.repository = repository;
    this.params = params;
  }

  getInitialState(): ProfileUpdateState {
    return {
      type: this.params.profile !== null ? 'loaded' : 'idle',
      errorMessage: null,
      profile: this.params.profile,
      values: {
        username: this.params.profile?.username ?? '',
        name: this.params.profile?.name ?? '',
      },
    };
  }

  getNextState(
    state: ProfileUpdateState,
    action: ProfileUpdateAction
  ): ProfileUpdateState {
    return match([state, action])
      .returnType<ProfileUpdateState>()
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
          values: { username: profile.username, name: profile.name },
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
      .with(
        [{ type: 'loaded' }, { type: 'SUBMIT' }],
        ([state, { values }]) => ({
          ...state,
          values,
          type: 'submitting',
        })
      )
      .with(
        [{ type: 'submitError' }, { type: 'SUBMIT' }],
        ([state, { values }]) => ({
          ...state,
          values,
          type: 'submitting',
        })
      )
      .with(
        [{ type: 'submitting' }, { type: 'SUBMIT_SUCCESS' }],
        ([state]) => ({
          ...state,
          type: 'submitSuccess',
          profile: state.profile && { ...state.profile, ...state.values },
        })
      )
      .with(
        [{ type: 'submitting' }, { type: 'SUBMIT_ERROR' }],
        ([state, { errorMessage }]) => ({
          ...state,
          type: 'submitError',
          errorMessage,
        })
      )
      .with(
        [{ type: 'submitError' }, { type: 'SUBMIT_CANCEL' }],
        ([state]) => ({
          ...state,
          type: 'loaded',
        })
      )
      .with(
        [{ type: 'submitSuccess' }, { type: 'SUBMIT_RESET' }],
        ([state]) => ({
          ...state,
          type: 'loaded',
        })
      )
      .otherwise(() => state);
  }

  onStateChange(
    state: ProfileUpdateState,
    dispatch: (action: ProfileUpdateAction) => void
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
      .with({ type: 'submitting' }, ({ values }) => {
        this.repository
          .updateProfile(values)
          .then(() => dispatch({ type: 'SUBMIT_SUCCESS' }))
          .catch(() =>
            dispatch({ type: 'SUBMIT_ERROR', errorMessage: 'Submit failed' })
          );
      })
      .with({ type: 'submitSuccess' }, () => {
        dispatch({ type: 'SUBMIT_RESET' });
      })
      .otherwise(() => {
        // noop
      });
  }
}
