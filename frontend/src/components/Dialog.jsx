import { useLayoutEffect, useRef } from 'react';
import './Dialog.css';

/** Modal dialog. Escape, the backdrop and unmounting all close it and return focus. */
export default function Dialog({ labelledBy, className = '', onClose, children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      aria-labelledby={labelledBy}
      onClose={(e) => { if (e.target === ref.current && !ref.current.open) onClose(); }}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
    >
      {children}
    </dialog>
  );
}
