import Dialog from './Dialog';
import BGGConnectForm from './BGGConnectForm';
import './AddGameModal.css';

/** Asks for the BoardGameGeek login that updating game details needs. */
export default function RefreshLoginModal({ onConnected, onClose }) {
  return (
    <Dialog labelledBy="refresh-title" className="add-dialog" onClose={onClose}>
      <div className="add-body">
        <h2 id="refresh-title">Update game details</h2>
        <BGGConnectForm
          intro="Log in to BoardGameGeek to get the latest complexity and rating for your games."
          submitLabel="Log in and update"
          onConnected={onConnected}
        />
      </div>
      <div className="dialog-actions">
        <button type="button" className="btn btn-outline" onClick={onClose}>Close</button>
      </div>
    </Dialog>
  );
}
