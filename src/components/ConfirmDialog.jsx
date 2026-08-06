// ConfirmDialog — lightweight modal for destructive confirmations.
// Thin wrapper over ConfirmationModal so existing pages keep a stable API.

import ConfirmationModal from './admin/ConfirmationModal'

const ConfirmDialog = ({
  open = false,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) => {
  return (
    <ConfirmationModal
      open={open}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      tone={danger === false ? 'primary' : 'danger'}
      loading={loading}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}

export default ConfirmDialog
