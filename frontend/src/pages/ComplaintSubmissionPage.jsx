import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import { complaintService } from '../services/complaintService';
import { evidenceService } from '../services/evidenceService';
import { useUI } from '../hooks/useUI';
import LoadingSpinner from '../components/common/LoadingSpinner';
import FileUploadButton from '../components/ui/FileUploadButton';
import { getErrorMessage } from '../utils/helpers';
import { COMPLAINT_CATEGORIES, complaintDetailPath } from '../utils/constants';

const initialForm = {
  title: '',
  description: '',
  category: '',
  companyName: '',
  purchaseDate: '',
  amount: '',
};

/**
 * The backend's ComplaintCreate schema only has complaint_text,
 * category, company_name, product_or_service, and complaint_date —
 * there's no dedicated title/amount column. To keep this form
 * genuinely wired to the real API (rather than inventing backend
 * fields), the title is used as the opening line of complaint_text
 * and the amount is folded into the text as a labeled line, while
 * everything else maps 1:1 to real fields.
 */
function buildComplaintText({ title, description, amount }) {
  const lines = [title.trim()];
  if (amount) lines.push(`Amount involved: ₹${amount}`);
  lines.push('', description.trim());
  return lines.filter(Boolean).join('\n');
}

export default function ComplaintSubmissionPage() {
  const navigate = useNavigate();
  const { showSnackbar } = useUI();

  const [form, setForm] = useState(initialForm);
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (form.title.trim().length + form.description.trim().length < 10) {
      setErrorMessage('Please provide a bit more detail — the complaint description is too short.');
      return;
    }

    setIsSubmitting(true);
    try {
      const complaint = await complaintService.createComplaint({
        complaint_text: buildComplaintText(form),
        category: form.category || null,
        company_name: form.companyName.trim() || null,
        product_or_service: null,
        complaint_date: form.purchaseDate ? new Date(form.purchaseDate).toISOString() : null,
      });

      if (evidenceFile) {
        try {
          await evidenceService.uploadEvidence(complaint.id, evidenceFile);
        } catch (evidenceError) {
          // Complaint was created successfully — surface the evidence
          // failure separately rather than losing the submission.
          showSnackbar(
            `Complaint submitted, but the evidence file failed to upload: ${getErrorMessage(evidenceError)}`,
            'warning'
          );
          navigate(complaintDetailPath(complaint.id));
          return;
        }
      }

      showSnackbar('Complaint submitted successfully.', 'success');
      navigate(complaintDetailPath(complaint.id));
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not submit your complaint.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Submit a Complaint
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Describe what happened — our AI agents will analyze it, find applicable
        laws, and help you draft a formal complaint letter.
      </Typography>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 4 }, maxWidth: 720 }}>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          {errorMessage && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {errorMessage}
            </Alert>
          )}

          <Stack spacing={2.5}>
            <TextField
              label="Complaint title"
              value={form.title}
              onChange={handleChange('title')}
              required
              fullWidth
              placeholder="e.g. Defective washing machine, no response from seller"
            />

            <TextField
              label="Complaint description"
              value={form.description}
              onChange={handleChange('description')}
              required
              fullWidth
              multiline
              minRows={5}
              placeholder="Describe what happened, when, and what you'd like resolved…"
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  label="Category"
                  value={form.category}
                  onChange={handleChange('category')}
                  fullWidth
                  helperText="Optional — our Complaint Analysis agent can detect this for you"
                >
                  <MenuItem value="">
                    <em>Let AI detect it</em>
                  </MenuItem>
                  {COMPLAINT_CATEGORIES.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Company name"
                  value={form.companyName}
                  onChange={handleChange('companyName')}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Purchase / incident date"
                  type="date"
                  value={form.purchaseDate}
                  onChange={handleChange('purchaseDate')}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Amount involved (₹)"
                  type="number"
                  value={form.amount}
                  onChange={handleChange('amount')}
                  fullWidth
                  inputProps={{ min: 0, step: '0.01' }}
                />
              </Grid>
            </Grid>

            <Box>
              <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                Evidence (optional)
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <FileUploadButton
                  label={evidenceFile ? 'Change file' : 'Attach invoice, bill, or photo'}
                  accept="image/*,application/pdf"
                  onFileSelected={setEvidenceFile}
                />
                {evidenceFile && (
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {evidenceFile.name}
                  </Typography>
                )}
              </Stack>
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting}
              startIcon={isSubmitting ? <LoadingSpinner size={18} /> : <SendOutlinedIcon />}
              sx={{ alignSelf: 'flex-start', px: 4 }}
            >
              {isSubmitting ? 'Submitting…' : 'Submit complaint'}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
