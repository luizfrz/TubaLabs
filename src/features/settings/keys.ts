import { create } from 'zustand';

export const ACTIONS = [
  { id: 'v1', label: '1º pisto' },
  { id: 'v2', label: '2º pisto' },
  { id: 'v3', label: '3º pisto' },
  { id: 'open', label: 'Livre (Dedilhados)' },
  { id: 'low', label: 'Grave (Dedilhados)' },
  { id: 'high', label: 'Fino (Dedilhados)' },
  { id: 'confirm', label: 'Confirmar (Prática)' },
  { id: 'clear', label: 'Limpar (Prática)' },
] as const;

export type Action = (typeof ACTIONS)[number]['id'];
export type Keys = Record<Action, string>;

export const DEFAULT_KEYS: Keys = {
  v1: '1', v2: '2', v3: '3', open: '0', low: 'g', high: 'f', confirm: 'enter', clear: 'backspace',
};

const STORAGE = 'atalhos';

function load(): Keys {
  const keys = { ...DEFAULT_KEYS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) ?? '{}');
    for (const { id } of ACTIONS) if (typeof saved?.[id] === 'string') keys[id] = saved[id];
  } catch {
    // armazenamento bloqueado ou corrompido: fica o padrão
  }
  return keys;
}

function save(keys: Keys) {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(keys));
  } catch {
    // vale só até recarregar
  }
}

export const useKeys = create<{ keys: Keys; bind: (a: Action, key: string) => void; reset: () => void }>((set, get) => ({
  keys: load(),
  bind: (action, key) => {
    const keys = { ...get().keys };
    const k = key.toLowerCase();
    // tecla já usada: as duas ações trocam, para nunca haver duas com a mesma
    const other = ACTIONS.find((a) => a.id !== action && keys[a.id] === k);
    if (other) keys[other.id] = keys[action];
    keys[action] = k;
    save(keys);
    set({ keys });
  },
  reset: () => {
    save(DEFAULT_KEYS);
    set({ keys: { ...DEFAULT_KEYS } });
  },
}));

export const actionOf = (key: string): Action | undefined => {
  const { keys } = useKeys.getState();
  return ACTIONS.find((a) => keys[a.id] === key.toLowerCase())?.id;
};

const NAMES: Record<string, string> = {
  ' ': 'Espaço', enter: 'Enter', backspace: 'Backspace', delete: 'Delete',
  arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→',
};

export const keyName = (key: string): string => NAMES[key] ?? key.toUpperCase();
