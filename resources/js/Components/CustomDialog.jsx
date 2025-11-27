import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

const CustomDialog = ({
  open,
  onClose,
  title,
  children,
  onSubmit,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  maxWidth = "sm",
  fullWidth = true,
}) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth={fullWidth} maxWidth={maxWidth}>
      {title && <DialogTitle>{title}</DialogTitle>}

      <DialogContent sx={{paddingTop:'10px !important'}}>
        {children}
      </DialogContent>

      <DialogActions>
        <div className="flex gap-4">
            <button onClick={onClose} className="text-md">
            {cancelLabel}
            </button>
            <button onClick={onSubmit} className='bg-[#2B7EFE] px-2 py-1 rounded-lg text-md text-white'>
            {submitLabel}
            </button>
        </div>
      </DialogActions>
    </Dialog>
  );
};

export default CustomDialog;