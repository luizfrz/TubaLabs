import { useEffect, useState } from 'react';
import { ACTIONS, keyName, useKeys, type Action } from '../lib/keys';
import { Button } from '../ui';

export function KeyEditor() {
  const { keys, bind, reset } = useKeys();
  const [open, setOpen] = useState(false);
  const [waiting, setWaiting] = useState<Action>();

  useEffect(() => {
    if (!waiting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') return setWaiting(undefined);
      // captura na frente dos atalhos da tela, para a tecla não tocar nada
      e.preventDefault();
      e.stopPropagation();
      if (e.ctrlKey || e.metaKey || e.altKey || ['Shift', 'Dead', 'Unidentified', 'CapsLock'].includes(e.key)) return;
      if (e.key !== 'Escape') bind(waiting, e.key);
      setWaiting(undefined);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [waiting, bind]);

  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        variant="secondary"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          setWaiting(undefined);
        }}
      >
        {open ? 'Fechar atalhos' : 'Editar atalhos'}
      </Button>
      {open && (
        <div className="flex w-full max-w-[360px] flex-col gap-2 rounded-[14px] border-[1.5px] border-black p-4">
          <p className="m-0 text-[13px] text-mute">Clique na tecla e pressione a nova. Esc cancela.</p>
          {ACTIONS.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-4 text-[14px]">
              <span>{a.label}</span>
              <button
                type="button"
                aria-label={`Trocar tecla: ${a.label}`}
                onClick={() => setWaiting(a.id)}
                className="min-w-[96px] rounded-md border-[1.5px] border-black px-3 py-1 font-mono"
              >
                {waiting === a.id ? '…' : keyName(keys[a.id])}
              </button>
            </div>
          ))}
          <Button variant="secondary" onClick={reset}>
            Restaurar padrão
          </Button>
        </div>
      )}
    </div>
  );
}
