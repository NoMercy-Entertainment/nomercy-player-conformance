import type { EventEntry } from './model';

export const PHASE_AWARE_MUTATION_CONTRACT: readonly EventEntry[] = [
  {
    map: 'base',
    id: 'beforeMutation',
    meaning: 'A method is about to change the player; a listener may prevent it.',
    web: `BeforeEvent<{
  method: string;
  args: ReadonlyArray<unknown>;
  phase: PlayerPhase;
  dispatchStack: ReadonlyArray<string>;
}>`,
    native: { key: 'BeforeMutation', type: 'BeforeEvent<BeforeMutationPayload>', payload: ['val method: String', 'val args: List<Any?>', 'val phase: tv.nomercy.player.core.player.PlayerPhase', 'val dispatchStack: List<String>'] },
  },
  {
    map: 'base',
    id: 'mutationPrevented',
    meaning: 'A listener refused a change to the player.',
    web: `{
  method: string;
  reason: PreventedReason;
  cause?: unknown;
}`,
    native: { key: 'MutationPrevented', type: 'MutationPreventedPayload', payload: ['val method: String', 'val reason: String', 'val cause: Any? = null'] },
  },
];
