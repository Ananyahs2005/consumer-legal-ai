import { useRef } from 'react';
import { Button } from '@mui/material';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';

/**
 * MUI-styled wrapper around a native <input type="file">, since MUI
 * has no file-input component of its own.
 */
export default function FileUploadButton({
  onFileSelected,
  label = 'Upload file',
  accept,
  disabled = false,
  variant = 'outlined',
}) {
  const inputRef = useRef(null);

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    if (file) onFileSelected(file);
    // Reset so selecting the same file again still fires onChange.
    event.target.value = '';
  };

  return (
    <>
      <Button
        variant={variant}
        component="label"
        startIcon={<UploadFileOutlinedIcon />}
        disabled={disabled}
      >
        {label}
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={accept}
          onChange={handleChange}
        />
      </Button>
    </>
  );
}
