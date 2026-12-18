import './Toasts.css';

export default function Toasts({ toasts }) {
  return (
    <div className="toasts" role="status">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <span>{t.message}</span>
          {t.onUndo && (
            // Removing closes the dialog and its game, so put focus on the next useful action.
            <button type="button" className="btn-link" autoFocus onClick={t.onUndo}>Undo</button>
          )}
        </div>
      ))}
    </div>
  );
}
