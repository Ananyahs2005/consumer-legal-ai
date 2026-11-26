import { useState } from 'react';
import {
  Chip,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import TextSnippetOutlinedIcon from '@mui/icons-material/TextSnippetOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import SectionCard from './SectionCard';
import EmptyState from '../common/EmptyState';
import ConfirmDialog from '../common/ConfirmDialog';
import FileUploadButton from '../ui/FileUploadButton';
import LoadingSpinner from '../common/LoadingSpinner';
import { formatDate, getErrorMessage } from '../../utils/helpers';

export default function EvidenceSection({
  evidence,
  onUploadEvidence,
  onDeleteEvidence,
  onExtractText,
  showSnackbar,
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [extractingId, setExtractingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleUpload = async (file) => {
    setIsUploading(true);
    try {
      await onUploadEvidence(file);
      showSnackbar('Evidence uploaded.', 'success');
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Upload failed.'), 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleExtract = async (evidenceId) => {
    setExtractingId(evidenceId);
    try {
      await onExtractText(evidenceId);
      showSnackbar('Text extracted.', 'success');
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'OCR extraction failed.'), 'error');
    } finally {
      setExtractingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await onDeleteEvidence(deleteTarget.id);
      showSnackbar('Evidence deleted.', 'success');
      setDeleteTarget(null);
    } catch (error) {
      showSnackbar(getErrorMessage(error, 'Could not delete evidence.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <SectionCard title="Evidence" icon={ImageOutlinedIcon}>
      <Stack spacing={2}>
        <FileUploadButton
          label={isUploading ? 'Uploading…' : 'Upload evidence'}
          accept="image/*,application/pdf"
          disabled={isUploading}
          onFileSelected={handleUpload}
        />

        {!evidence || evidence.length === 0 ? (
          <EmptyState
            title="No evidence uploaded"
            description="Attach invoices, bills, photos, or PDFs to support your complaint."
          />
        ) : (
          <Stack divider={<Divider />} spacing={1.5}>
            {evidence.map((file) => (
              <Stack key={file.id} spacing={0.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap">
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                    <Typography variant="body2" noWrap fontWeight={600}>
                      {file.file_name}
                    </Typography>
                    <Chip size="small" variant="outlined" label={file.file_type} />
                  </Stack>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Tooltip title={file.ocr_extracted_text ? 'Text already extracted' : 'Extract text (OCR)'}>
                      <span>
                        <IconButton
                          size="small"
                          onClick={() => handleExtract(file.id)}
                          disabled={extractingId === file.id}
                        >
                          {extractingId === file.id ? (
                            <LoadingSpinner size={16} />
                          ) : (
                            <TextSnippetOutlinedIcon fontSize="small" />
                          )}
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={() => setDeleteTarget(file)}>
                        <DeleteOutlineOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Uploaded {formatDate(file.uploaded_at)}
                </Typography>
                {file.ocr_extracted_text && (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    “{file.ocr_extracted_text}”
                  </Typography>
                )}
              </Stack>
            ))}
          </Stack>
        )}
      </Stack>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this evidence file?"
        description={deleteTarget?.file_name}
        confirmLabel="Delete"
        confirmColor="error"
        loading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </SectionCard>
  );
}
