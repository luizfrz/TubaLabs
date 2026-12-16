import { expect, test } from 'vitest';
import { actionOf, useKeys } from '../../src/lib/keys';

test('tecla já usada troca as duas ações; restaurar volta ao padrão', () => {
  useKeys.getState().bind('v1', '2');
  expect([actionOf('2'), actionOf('1')]).toEqual(['v1', 'v2']);
  useKeys.getState().reset();
  expect(actionOf('1')).toBe('v1');
});
