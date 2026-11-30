import { NativeBridge } from '../../utils/nativeBridge';

export const executeSDUIAction = (item, onModalOpen) => {
  if (!item || !item.action) return;

  NativeBridge.vibrate(25);

  switch (item.action) {
    case 'NATIVE_TOAST':
      NativeBridge.showToast(item.target || item.title || 'Action triggered');
      break;

    case 'NAVIGATE':
      NativeBridge.showToast(`Navigating to: ${item.target}`);
      break;

    case 'OPEN_MODAL':
      if (onModalOpen) {
        onModalOpen({
          title: item.title || 'Details',
          content: item.target || 'Server-controlled modal content.'
        });
      }
      break;

    case 'JOIN_STREAM':
      NativeBridge.showToast(`Joining Room: ${item.name || item.target}...`);
      break;

    case 'OPEN_BROWSER':
      if (item.target) {
        window.open(item.target, '_blank');
      }
      break;

    default:
      NativeBridge.showToast(`Action: ${item.action} (${item.target || ''})`);
      break;
  }
};
