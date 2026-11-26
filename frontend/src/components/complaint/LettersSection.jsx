import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import SectionCard from './SectionCard';
import EmptyState from '../common/EmptyState';
import ConfirmDialog from '../common/ConfirmDialog';
import { downloadLetterAsDocx, downloadLetterAsPdf } from '../../utils/letterExport';
import { formatDate, getErrorMessage } from '../../utils/helpers';

export default function LettersSection({ letters, onGenerateLetter, onDeleteLetter, showSnackbar }) {
  const [isRunning, setIsRunning] = useState(false);
  const [previewLetter, setPreviewLetter] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      await onGenerateLetter();
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Letter generation failed.'), 'error');
    } finally {
      setIsRunning(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await onDeleteLetter(deleteTarget.id);
      showSnackbar('Letter deleted.', 'success');
      setDeleteTarget(null);
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Could not delete letter.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <SectionCard
      title="Generated Complaint Letters"
      icon={ArticleOutlinedIcon}
      actionLabel="Generate letter"
      onAction={handleRun}
      isRunning={isRunning}
    >
      {!letters || letters.length === 0 ? (
        <EmptyState
          title="No letters generated yet"
          description="Drafts a formal complaint letter using this complaint's details and any laws retrieved for it."
        />
      ) : (
        <Stack divider={<Divider />} spacing={1.5}>
          {letters.map((letter) => (
            <Stack
              key={letter.id}
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={1}
            >
              <Stack sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap>
                  {letter.subject}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Generated {formatDate(letter.generated_at)}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5}>
                <Tooltip title="Preview">
                  <IconButton size="small" onClick={() => setPreviewLetter(letter)}>
                    <VisibilityOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download PDF">
                  <IconButton size="small" onClick={() => downloadLetterAsPdf(letter)}>
                    <PictureAsPdfOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download DOCX">
                  <IconButton size="small" onClick={() => downloadLetterAsDocx(letter)}>
                    <DescriptionOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton size="small" onClick={() => setDeleteTarget(letter)}>
                    <DeleteOutlineOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>
          ))}
        </Stack>
      )}

      <Dialog open={Boolean(previewLetter)} onClose={() => setPreviewLetter(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{previewLetter?.subject}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
            {previewLetter?.letter_content}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => downloadLetterAsPdf(previewLetter)} startIcon={<PictureAsPdfOutlinedIcon />}>
            PDF
          </Button>
          <Button onClick={() => downloadLetterAsDocx(previewLetter)} startIcon={<DescriptionOutlinedIcon />}>
            DOCX
          </Button>
          <Button onClick={() => setPreviewLetter(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this letter?"
        description={deleteTarget?.subject}
        confirmLabel="Delete"
        confirmColor="error"
        loading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </SectionCard>
  );
}
